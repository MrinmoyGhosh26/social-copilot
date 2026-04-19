import { Worker, Job } from "bullmq";
import { connection } from "../client";
import { db } from "@/lib/db";
import { connectedAccounts } from "@/lib/db/schema";
import { eq, lte, and, isNotNull } from "drizzle-orm";
import { decrypt, encrypt } from "@/lib/oauth/encryption";
import { getPlatformConfig } from "@/lib/oauth/platforms";

export const tokenRefreshWorker = new Worker(
  "token-refresh",
  async (job: Job) => {
    if (job.name === "daily-refresh") {
      console.log("Starting daily token refresh check...");
      
      // 1. Find tokens expiring in the next 48 hours
      const fortyEightHoursFromNow = new Date(Date.now() + 48 * 60 * 60 * 1000);
      
      const accountsToRefresh = await db.query.connectedAccounts.findMany({
        where: and(
          isNotNull(connectedAccounts.tokenExpiresAt),
          lte(connectedAccounts.tokenExpiresAt, fortyEightHoursFromNow),
          isNotNull(connectedAccounts.refreshToken)
        ),
      });

      console.log(`Found ${accountsToRefresh.length} accounts needing refresh.`);

      for (const account of accountsToRefresh) {
        try {
          const config = getPlatformConfig(account.platform);
          if (!config || !account.refreshToken) continue;

          const decryptedRefreshToken = decrypt(account.refreshToken);

          // 2. Refresh the token
          const response = await fetch(config.tokenUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              client_id: config.clientId,
              client_secret: config.clientSecret,
              refresh_token: decryptedRefreshToken,
              grant_type: "refresh_token",
            }),
          });

          const data = await response.json();

          if (!response.ok) {
            console.error(`Refresh failed for ${account.platform} (ID: ${account.id}):`, data);
            await db.update(connectedAccounts)
              .set({ needsReauth: true })
              .where(eq(connectedAccounts.id, account.id));
            continue;
          }

          // 3. Update the database
          const encryptedAccessToken = encrypt(data.access_token);
          const encryptedRefreshToken = data.refresh_token ? encrypt(data.refresh_token) : account.refreshToken; // reuse if not rotated
          const expiresAt = data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : account.tokenExpiresAt;

          await db.update(connectedAccounts)
            .set({
              accessToken: encryptedAccessToken,
              refreshToken: encryptedRefreshToken,
              tokenExpiresAt: expiresAt,
              needsReauth: false,
            })
            .where(eq(connectedAccounts.id, account.id));
            
          console.log(`Successfully refreshed token for ${account.platform} (ID: ${account.id})`);
        } catch (err) {
          console.error(`Error refreshing token for account ${account.id}:`, err);
          await db.update(connectedAccounts)
            .set({ needsReauth: true })
            .where(eq(connectedAccounts.id, account.id));
        }
      }
    }
  },
  { connection }
);

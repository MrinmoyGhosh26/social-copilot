import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { connectedAccounts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { PlatformCard } from "@/components/dashboard/PlatformCard";
import { 
  InstagramIcon, 
  YouTubeIcon, 
  TikTokIcon, 
  FacebookIcon, 
  LinkedInIcon, 
  PinterestIcon, 
  DiscordIcon, 
  TwitterIcon, 
  SlackIcon 
} from "@/components/icons/social-icons";
import { redirect } from "next/navigation";
import { getOrCreateDbUser, getUserPlan } from "@/lib/db/user";
import { PLAN_LIMITS } from "@/lib/billing/plans";
import { UpgradePrompt } from "@/components/billing/UpgradePrompt";

const SUPPORTED_PLATFORMS = [
  { id: "instagram", name: "Instagram", icon: <InstagramIcon className="h-6 w-6" /> },
  { id: "youtube", name: "YouTube", icon: <YouTubeIcon className="h-6 w-6" /> },
  { id: "tiktok", name: "TikTok", icon: <TikTokIcon className="h-6 w-6" /> },
  { id: "facebook", name: "Facebook", icon: <FacebookIcon className="h-6 w-6" /> },
  { id: "linkedin", name: "LinkedIn", icon: <LinkedInIcon className="h-6 w-6" /> },
  { id: "pinterest", name: "Pinterest", icon: <PinterestIcon className="h-6 w-6" /> },
  { id: "discord", name: "Discord", icon: <DiscordIcon className="h-6 w-6" /> },
  { id: "twitter", name: "Twitter/X", icon: <TwitterIcon className="h-6 w-6" /> },
  { id: "slack", name: "Slack", icon: <SlackIcon className="h-6 w-6" /> },
];

export default async function AccountsPage() {
  const { userId: clerkId } = await auth();
  
  if (!clerkId) {
    redirect("/sign-in");
  }

  const user = await getOrCreateDbUser(clerkId);
  
  // Fetch connected accounts and plan in parallel
  const [connections, plan] = await Promise.all([
    db.query.connectedAccounts.findMany({
      where: eq(connectedAccounts.userId, user.id),
    }),
    getUserPlan(user.id),
  ]);

  const connectedCount = connections.length;
  const maxAccounts = PLAN_LIMITS[plan].maxConnectedAccounts;
  const isAtLimit = connectedCount >= maxAccounts && plan === "free";

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Social Accounts
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Connect and manage your social platform connections.
          </p>
        </div>
        
        <div className="bg-accent/50 border border-border/50 px-4 py-2 rounded-2xl flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Plan Usage</span>
            <span className="text-sm font-semibold">{connectedCount} / {PLAN_LIMITS[plan].maxConnectedAccounts >= 999999 ? "∞" : maxAccounts} Accounts</span>
          </div>
          <div className="h-10 w-[2px] bg-border/50 hidden sm:block"></div>
          <div className="w-24 h-2 bg-background rounded-full overflow-hidden hidden sm:block">
            <div 
              className="h-full bg-primary transition-all duration-500" 
              style={{ width: `${Math.min(100, (connectedCount / Math.max(1, maxAccounts)) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {isAtLimit && (
        <div className="mb-8">
          <UpgradePrompt
            feature="More Social Accounts"
            description={`You've reached your free limit of ${maxAccounts} accounts. Upgrade to Pro to connect up to 10 accounts.`}
            currentPlan="free"
            requiredPlan="pro"
            current={connectedCount}
            limit={maxAccounts}
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {SUPPORTED_PLATFORMS.map((platform) => {
          const connection = connections.find((c) => c.platform === platform.id);
          
          return (
            <PlatformCard
              key={platform.id}
              id={platform.id}
              name={platform.name}
              icon={platform.icon}
              isConnected={!!connection}
              username={connection?.platformUsername ?? undefined}
              avatarUrl={undefined}
              expiresAt={connection?.tokenExpiresAt ?? undefined}
              needsReauth={connection?.needsReauth ?? false}
              connectionId={connection?.id}
            />
          );
        })}
      </div>
      
      <div className="mt-12 p-6 rounded-3xl bg-gradient-to-br from-primary/5 to-transparent border border-primary/10">
        <h2 className="text-lg font-semibold mb-2">Security Note</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Social Copilot encrypts all access tokens using AES-256-GCM. 
          We never store your passwords and only request the minimum permissions needed to publish content on your behalf.
          You can revoke access at any time from this dashboard or from the platform's security settings.
        </p>
      </div>
    </div>
  );
}

import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { users, subscriptions } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { env } from '@/lib/env';

export async function POST(req: Request) {
  const SIGNING_SECRET = env.CLERK_WEBHOOK_SECRET;

  if (!SIGNING_SECRET) {
    throw new Error('Error: Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local');
  }

  // Create new Svix instance with secret
  const wh = new Webhook(SIGNING_SECRET);

  // Get headers
  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error: Missing Svix headers', {
      status: 400,
    });
  }

  // Get body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  let evt: WebhookEvent;

  // Verify payload with headers
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Error: Could not verify webhook:', err);
    return new Response('Error: Verification failed', {
      status: 400,
    });
  }

  const { id } = evt.data;
  const eventType = evt.type;

  if (eventType === 'user.created' || eventType === 'user.updated') {
    const { email_addresses, first_name, last_name, image_url, id: clerkId } = evt.data;
    const email = email_addresses[0]?.email_address;
    const name = `${first_name ?? ''} ${last_name ?? ''}`.trim();

    if (eventType === 'user.created') {
      await db.insert(users).values({
        clerkId,
        email,
        name,
        avatarUrl: image_url,
      }).onConflictDoUpdate({
        target: users.clerkId,
        set: {
          email,
          name,
          avatarUrl: image_url,
        },
      });
    } else {
      await db.update(users)
        .set({
          email,
          name,
          avatarUrl: image_url,
        })
        .where(eq(users.clerkId, clerkId));
    }
  }

  if (eventType === 'user.deleted') {
    const { id: clerkId } = evt.data;
    if (clerkId) {
      await db.delete(users).where(eq(users.clerkId, clerkId));
    }
  }

  // Note: Subscription events usually come from Stripe or Clerk's own sub system
  // The user requested handling of `subscription.created` and `subscription.updated`.
  // These are often custom events or from a direct integration.
  // Assuming they follow a similar pattern if they are present in the Clerk webhook events.
  
  if (eventType as string === 'subscription.created' || eventType as string === 'subscription.updated') {
    const data = evt.data as any;
    const clerkUserId = data.user_id;
    const subscriptionId = data.id;
    const plan = data.plan?.name?.toLowerCase() || 'free';
    const status = data.status;
    const currentPeriodEnd = data.current_period_end ? new Date(data.current_period_end * 1000) : null;

    // Find the internal user ID first
    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkUserId),
    });

    if (user) {
      await db.insert(subscriptions).values({
        userId: user.id,
        clerkSubscriptionId: subscriptionId,
        plan: plan as any,
        status,
        currentPeriodEnd,
      }).onConflictDoUpdate({
        target: subscriptions.clerkSubscriptionId,
        set: {
          plan: plan as any,
          status,
          currentPeriodEnd,
        },
      });
    }
  }

  return new Response('Webhook received', { status: 200 });
}

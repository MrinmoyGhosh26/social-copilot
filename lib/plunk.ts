import Plunk from '@plunk/node';
import { env } from '@/lib/env';

let plunkClient: Plunk | null = null;

if (env.PLUNK_API_KEY) {
  plunkClient = new Plunk(env.PLUNK_API_KEY);
}

export const sendNotificationEmail = async ({
  to,
  subject,
  body,
}: {
  to: string;
  subject: string;
  body: string;
}) => {
  if (!plunkClient) {
    console.warn("Plunk is not configured. Email not sent:", subject);
    return false;
  }

  try {
    await plunkClient.emails.send({
      to,
      subject,
      body,
    });
    return true;
  } catch (error) {
    console.error("Failed to send Plunk email:", error);
    return false;
  }
};

export const sendPostFailureEmail = async (
  email: string,
  platform: string,
  contentStr: string,
  errorMessage: string
) => {
  const shortContent = contentStr.length > 50 ? contentStr.substring(0, 50) + "..." : contentStr;
  
  const body = `
    <h2>Post Publishing Failed</h2>
    <p>We encountered an error while trying to publish your post to <strong>${platform}</strong>.</p>
    <p><strong>Error Details:</strong> ${errorMessage}</p>
    <p><strong>Post Preview:</strong> "${shortContent}"</p>
    <br/>
    <p>You can view and retry this post from your Social Copilot dashboard.</p>
  `;

  return sendNotificationEmail({
    to: email,
    subject: `Action Required: Failed to post on ${platform}`,
    body,
  });
};

export const sendPostSuccessEmail = async (
  email: string,
  contentStr: string
) => {
  const shortContent = contentStr.length > 50 ? contentStr.substring(0, 50) + "..." : contentStr;
  
  const body = `
    <h2>Post Published Successfully! 🎉</h2>
    <p>Your scheduled post was successfully published to your connected platforms.</p>
    <p><strong>Post Preview:</strong> "${shortContent}"</p>
    <br/>
    <p>Check out your Social Copilot dashboard to view its performance soon!</p>
  `;

  return sendNotificationEmail({
    to: email,
    subject: `Your post was successfully published!`,
    body,
  });
};

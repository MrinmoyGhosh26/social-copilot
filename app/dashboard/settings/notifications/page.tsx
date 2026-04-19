"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

export default function NotificationSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    notifyOnFailure: true,
    notifyOnPublish: false,
    notifyWeeklyDigest: false,
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setSettings({
            notifyOnFailure: data.notifyOnFailure ?? true,
            notifyOnPublish: data.notifyOnPublish ?? false,
            notifyWeeklyDigest: data.notifyWeeklyDigest ?? false,
          });
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (!res.ok) throw new Error("Failed to save notification settings");
      toast.success("Notification preferences updated!");
    } catch (error) {
      toast.error("Failed to update notification settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[200px] items-center justify-center">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Notification Preferences</h3>
        <p className="text-sm text-muted-foreground">
          Choose what you want to be notified about via email.
        </p>
      </div>
      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle>Email Notifications</CardTitle>
            <CardDescription>
              We'll send emails to the address associated with your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="notifyOnPublish" className="text-base">
                  Post Published
                </Label>
                <p className="text-sm text-muted-foreground">
                  Receive an email whenever a scheduled post is successfully published.
                </p>
              </div>
              <Switch
                id="notifyOnPublish"
                checked={settings.notifyOnPublish}
                onCheckedChange={(val) =>
                  setSettings({ ...settings, notifyOnPublish: val })
                }
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="notifyOnFailure" className="text-base">
                  Post Failures
                </Label>
                <p className="text-sm text-muted-foreground">
                  Receive an email whenever an automated scheduled post fails to publish.
                </p>
              </div>
              <Switch
                id="notifyOnFailure"
                checked={settings.notifyOnFailure}
                onCheckedChange={(val) =>
                  setSettings({ ...settings, notifyOnFailure: val })
                }
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="notifyWeeklyDigest" className="text-base">
                  Weekly Digest
                </Label>
                <p className="text-sm text-muted-foreground">
                  Receive a weekly summary of your social media engagement.
                </p>
              </div>
              <Switch
                id="notifyWeeklyDigest"
                checked={settings.notifyWeeklyDigest}
                onCheckedChange={(val) =>
                  setSettings({ ...settings, notifyWeeklyDigest: val })
                }
              />
            </div>

            <Button type="submit" disabled={saving}>
              {saving && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
              Save Preferences
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

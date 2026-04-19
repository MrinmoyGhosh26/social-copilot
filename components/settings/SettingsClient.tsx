"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import {
  User,
  Bell,
  Trash2,
  Save,
  Globe,
  Camera,
  Mail,
  ShieldAlert,
  Loader2,
  Check,
} from "lucide-react";

type Tab = "profile" | "notifications" | "danger";

interface SettingsClientProps {
  dbUser: {
    id: string;
    name: string | null;
    email: string;
    timezone: string;
    notifyOnFailure: boolean;
    notifyWeeklyDigest: boolean;
  };
  defaultTab?: Tab;
}


const TIMEZONES = Intl.supportedValuesOf
  ? Intl.supportedValuesOf("timeZone")
  : [
      "UTC",
      "America/New_York",
      "America/Los_Angeles",
      "America/Chicago",
      "Europe/London",
      "Europe/Paris",
      "Asia/Tokyo",
      "Asia/Kolkata",
      "Australia/Sydney",
    ];



export function SettingsClient({ dbUser, defaultTab = "profile" }: SettingsClientProps) {
  const router = useRouter();
  const { user: clerkUser } = useUser();
  const [activeTab, setActiveTab] = useState<Tab>(defaultTab);
  const [isPending, startTransition] = useTransition();

  // Profile state
  const [name, setName] = useState(dbUser.name ?? "");
  const [timezone, setTimezone] = useState(dbUser.timezone);
  const [profileSaved, setProfileSaved] = useState(false);

  // Notification state
  const [notifyOnFailure, setNotifyOnFailure] = useState(dbUser.notifyOnFailure);
  const [notifyWeeklyDigest, setNotifyWeeklyDigest] = useState(dbUser.notifyWeeklyDigest);
  const [notifSaved, setNotifSaved] = useState(false);

  // Danger zone
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const saveProfile = () => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/settings/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, timezone }),
        });
        if (!res.ok) throw new Error("Failed to save");
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 2500);
        toast.success("Profile updated");
        router.refresh();
      } catch {
        toast.error("Failed to save profile");
      }
    });
  };

  const saveNotifications = () => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/settings/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notifyOnFailure, notifyWeeklyDigest }),
        });
        if (!res.ok) throw new Error("Failed to save");
        setNotifSaved(true);
        setTimeout(() => setNotifSaved(false), 2500);
        toast.success("Notification preferences saved");
      } catch {
        toast.error("Failed to save preferences");
      }
    });
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== "DELETE") return;
    setIsDeleting(true);
    try {
      await clerkUser?.delete();
      router.push("/");
    } catch {
      toast.error("Failed to delete account. Please contact support.");
      setIsDeleting(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
    { id: "notifications", label: "Notifications", icon: <Bell className="h-4 w-4" /> },
    { id: "danger", label: "Danger Zone", icon: <ShieldAlert className="h-4 w-4" /> },
  ];

  return (
    <div className="flex gap-8 min-h-full">
      {/* Side tab nav */}
      <nav className="w-52 shrink-0 space-y-1 pt-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all text-left
              ${
                activeTab === tab.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              }
              ${tab.id === "danger" && activeTab !== "danger" ? "hover:text-destructive hover:bg-destructive/5" : ""}
              ${tab.id === "danger" && activeTab === "danger" ? "bg-destructive/10 text-destructive" : ""}
            `}
          >
            <span
              className={
                activeTab === tab.id
                  ? "text-primary"
                  : tab.id === "danger" && activeTab === "danger"
                  ? "text-destructive"
                  : "text-muted-foreground"
              }
            >
              {tab.icon}
            </span>
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Tab content */}
      <div className="flex-1 min-w-0">
        {/* ── PROFILE ── */}
        {activeTab === "profile" && (
          <div className="space-y-8">
            {/* Avatar section */}
            <div className="flex items-center gap-6 p-6 rounded-2xl border border-border bg-card">
              <div className="relative shrink-0">
                {clerkUser?.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={clerkUser.imageUrl}
                    alt="Avatar"
                    className="h-20 w-20 rounded-2xl object-cover ring-4 ring-border"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 ring-4 ring-border">
                    <User className="h-8 w-8 text-primary" />
                  </div>
                )}
                <div className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-card border border-border shadow-sm">
                  <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
              <div>
                <p className="font-semibold text-foreground text-lg">
                  {name || clerkUser?.fullName || "Your Name"}
                </p>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-0.5">
                  <Mail className="h-3.5 w-3.5" />
                  {dbUser.email}
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Avatar is managed via Clerk. Click your avatar in the sidebar to change it.
                </p>
              </div>
            </div>

            {/* Display name */}
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
              <div>
                <h3 className="font-semibold text-foreground">Display Name</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  This name appears across the app and syncs to your Clerk profile.
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your display name"
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
                />
              </div>
            </div>

            {/* Timezone */}
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10">
                  <Globe className="h-4.5 w-4.5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Timezone</h3>
                  <p className="text-sm text-muted-foreground">
                    Used for scheduling posts at the right local time.
                  </p>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Your Timezone
                </label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-input bg-background pl-10 pr-10 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow"
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2">
                    <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Save */}
            <div className="flex justify-end">
              <button
                onClick={saveProfile}
                disabled={isPending}
                className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-60"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : profileSaved ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {profileSaved ? "Saved!" : "Save Changes"}
              </button>
            </div>
          </div>
        )}

        {/* ── NOTIFICATIONS ── */}
        {activeTab === "notifications" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-foreground">Email Notifications</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Control which emails Social Copilot sends to {dbUser.email}.
                </p>
              </div>

              <div className="divide-y divide-border">
                {/* Notify on failure */}
                <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Post failure alerts
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Get notified immediately when a scheduled post fails to publish.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notifyOnFailure}
                    onChange={setNotifyOnFailure}
                  />
                </div>

                {/* Weekly digest */}
                <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Weekly digest
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      A weekly summary of your scheduled posts and performance.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notifyWeeklyDigest}
                    onChange={setNotifyWeeklyDigest}
                  />
                </div>
              </div>
            </div>

            {/* Save */}
            <div className="flex justify-end">
              <button
                onClick={saveNotifications}
                disabled={isPending}
                className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-60"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : notifSaved ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {notifSaved ? "Saved!" : "Save Preferences"}
              </button>
            </div>
          </div>
        )}

        {/* ── DANGER ZONE ── */}
        {activeTab === "danger" && (
          <div className="space-y-6">
            <div className="rounded-2xl border-2 border-destructive/30 bg-destructive/5 p-6 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10">
                  <ShieldAlert className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Delete Account</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Permanently delete your Social Copilot account, all connected
                    social accounts, scheduled posts, and auto-reply rules. This
                    action is irreversible and cannot be undone.
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-xl bg-background/50 border border-destructive/20 p-4">
                <p className="text-sm font-medium text-foreground">
                  Type{" "}
                  <code className="rounded bg-destructive/10 px-1.5 py-0.5 text-destructive font-mono text-xs">
                    DELETE
                  </code>{" "}
                  to confirm
                </p>
                <input
                  type="text"
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  placeholder="Type DELETE to confirm"
                  className="w-full rounded-xl border border-destructive/30 bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-destructive/30 transition-shadow font-mono"
                />
              </div>

              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirm !== "DELETE" || isDeleting}
                className="flex items-center gap-2 rounded-xl bg-destructive px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-destructive/20 hover:bg-destructive/90 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                {isDeleting ? "Deleting…" : "Delete My Account"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2 focus:ring-offset-background ${
        checked ? "bg-primary" : "bg-input"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-lg transform transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

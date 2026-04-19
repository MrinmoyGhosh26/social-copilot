"use client";

import { useState } from "react";
import {
  CreditCard,
  Zap,
  CheckCircle2,
  Shield,
  Settings,
} from "lucide-react";
import { PLAN_GRADIENT, PLAN_GLOW, type Plan } from "@/lib/billing/plans";
import { PricingTable } from "@clerk/nextjs";

interface BillingClientProps {
  currentPlan: Plan;
  subscription: {
    status: string;
    currentPeriodEnd: Date | null;
  } | null;
  debugData?: string;
}

export function BillingClient({ currentPlan, subscription, debugData }: BillingClientProps) {
  const [copied, setCopied] = useState(false);

  const copyDebugInfo = () => {
    const info = JSON.stringify({ currentPlan, subscription, debugData }, null, 2);
    navigator.clipboard.writeText(info);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    console.log("[Clerk Billing Diagnostics]", info);
  };

  const nextBillingDate = subscription?.currentPeriodEnd
    ? new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(new Date(subscription.currentPeriodEnd))
    : null;

  const statusColor = subscription?.status === "active"
    ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
    : "bg-amber-500/10 text-amber-500 border-amber-500/20";

  return (
    <div className="space-y-12">
      {/* Current plan card */}
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${PLAN_GRADIENT[currentPlan]} p-px shadow-xl ${PLAN_GLOW[currentPlan]}`}
      >
        <div className="relative rounded-[calc(1rem-1px)] bg-card p-6">
          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/5 rounded-[calc(1rem-1px)] pointer-events-none" />
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${PLAN_GRADIENT[currentPlan]} shadow-lg`}
            >
              {currentPlan === "free" ? (
                <Zap className="h-6 w-6 text-white" />
              ) : currentPlan === "pro" ? (
                <CreditCard className="h-6 w-6 text-white" />
              ) : (
                <Shield className="h-6 w-6 text-white" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xl font-bold text-foreground">
                  {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)} Plan
                </h3>
                {subscription?.status && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusColor}`}
                  >
                    {subscription.status}
                  </span>
                )}
                <button
                  onClick={copyDebugInfo}
                  className="ml-auto text-[10px] text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest font-bold"
                >
                  {copied ? "Diagnostics Copied!" : "Copy Diagnostics"}
                </button>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {currentPlan === "free"
                  ? "You're on the free plan. Upgrade to unlock all features."
                  : nextBillingDate
                  ? `Next billing date: ${nextBillingDate}`
                  : "Manage your subscription below."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Clerk Pricing Table */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Available Plans</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Toggle between monthly and annual billing to find the right fit.
          </p>
        </div>
        
        <div className="rounded-2xl border border-border bg-card/50 p-2 sm:p-6">
          <PricingTable />
        </div>
      </div>


      {/* Trust badges */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: <Shield className="h-4 w-4 text-emerald-500" />,
            title: "Secure payments",
            desc: "Powered by Stripe via Clerk Billing",
          },
          {
            icon: <Settings className="h-4 w-4 text-blue-500" />,
            title: "Cancel anytime",
            desc: "No lock-in, cancel whenever you want",
          },
          {
            icon: <Zap className="h-4 w-4 text-violet-500" />,
            title: "Instant activation",
            desc: "Upgrade and get access immediately",
          },
        ].map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
              {item.icon}
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Invoice History */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">Invoice History</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            View and download your past invoices.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium uppercase text-[10px] tracking-wider border-b border-border">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {/* This would be mapped from Clerk Billing API results */}
              <tr className="group">
                <td className="px-6 py-4 text-muted-foreground italic" colSpan={4}>
                  No recent invoices found. Access your full billing portal for complete history.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

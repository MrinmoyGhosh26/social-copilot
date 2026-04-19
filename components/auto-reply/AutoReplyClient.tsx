"use client";

import { useState, useEffect } from "react";
import { Plus, Bot, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { RuleBuilderDialog } from "./RuleBuilderDialog";
import { RuleCard } from "./RuleCard";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { UpgradePrompt } from "@/components/billing/UpgradePrompt";
import { PLAN_LIMITS } from "@/lib/billing/plans";


interface AutoReplyClientProps {
  connectedAccounts: {
    id: string;
    platform: string;
    username: string | null;
  }[];
  plan: string;
}

export type AutoReplyRule = {
  id: string;
  name: string;
  connectedAccountId: string;
  triggerType: "keyword" | "ai";
  keywords: string[] | null;
  replyTemplate: string;
  isActive: boolean;
  createdAt: string;
};

export function AutoReplyClient({ connectedAccounts, plan }: AutoReplyClientProps) {
  const [rules, setRules] = useState<AutoReplyRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AutoReplyRule | undefined>();

  const fetchRules = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/auto-reply/rules");
      if (!res.ok) throw new Error("Failed to fetch rules");
      const data = await res.json();
      setRules(data);
    } catch (error) {
      toast.error("Could not load auto-reply rules");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleCreateRule = () => {
    setEditingRule(undefined);
    setIsDialogOpen(true);
  };

  const handleEditRule = (rule: AutoReplyRule) => {
    setEditingRule(rule);
    setIsDialogOpen(true);
  };

  const handleDeleteRule = async (id: string) => {
    try {
      const res = await fetch(`/api/auto-reply/rules/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete rule");
      }
      setRules(rules.filter(r => r.id !== id));
      toast.success("Rule deleted successfully");
    } catch (error: any) {
      console.error("Delete rule error:", error);
      toast.error(error.message || "Failed to delete rule");
    }
  };

  const handleToggleRule = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/auto-reply/rules/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to update rule status");
      }
      setRules(rules.map(r => r.id === id ? { ...r, isActive } : r));
      toast.success(`Rule ${isActive ? "enabled" : "disabled"}`);
    } catch (error: any) {
      console.error("Toggle rule error:", error);
      toast.error(error.message || "Failed to update rule status");
    }
  };

  const planLimit = PLAN_LIMITS[plan as keyof typeof PLAN_LIMITS]?.maxAutoReplyRules ?? 2;
  const isAtLimit = rules.length >= planLimit && plan === "free";

  return (
    <div className="flex-1 space-y-8 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Auto-Reply</h2>
          <p className="text-muted-foreground">
            Manage your AI and keyword-based automatic response rules.
          </p>
        </div>
        <Button onClick={handleCreateRule} disabled={isAtLimit}>
          <Plus className="mr-2 h-4 w-4" /> Create Rule
        </Button>
      </div>

      {isAtLimit && (
        <UpgradePrompt
          feature="More Auto-Reply Rules"
          description="Upgrade to Pro to create up to 20 rules and unlock AI-powered replies."
          currentPlan={plan}
          requiredPlan="pro"
          current={rules.length}
          limit={planLimit}
        />
      )}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[200px] w-full rounded-xl" />
          ))}
        </div>
      ) : rules.length === 0 ? (
        <Empty className="flex-1">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertCircle className="h-6 w-6" />
            </EmptyMedia>
            <EmptyTitle>No auto-reply rules yet</EmptyTitle>
            <EmptyDescription>
              Create your first rule to automate responses to comments and mentions.
            </EmptyDescription>
          </EmptyHeader>
          <Button onClick={handleCreateRule} className="mt-4">
            <Plus className="mr-2 h-4 w-4" /> Create First Rule
          </Button>
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rules.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              accounts={connectedAccounts}
              onEdit={() => handleEditRule(rule)}
              onDelete={() => handleDeleteRule(rule.id)}
              onToggle={(active: boolean) => handleToggleRule(rule.id, active)}
            />
          ))}
        </div>
      )}

      <RuleBuilderDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        accounts={connectedAccounts}
        rule={editingRule}
        onSuccess={fetchRules}
      />
    </div>
  );
}

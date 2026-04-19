"use client";

import { useState, useEffect } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { toast } from "sonner";
import { AutoReplyRule } from "./AutoReplyClient";
import { Key, Bot, Sparkles } from "lucide-react";

interface RuleBuilderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: { id: string; platform: string; username: string | null }[];
  rule?: AutoReplyRule;
  onSuccess: () => void;
}

export function RuleBuilderDialog({ 
  open, 
  onOpenChange, 
  accounts, 
  rule, 
  onSuccess 
}: RuleBuilderDialogProps) {
  const [name, setName] = useState("");
  const [connectedAccountId, setConnectedAccountId] = useState("");
  const [triggerType, setTriggerType] = useState<"keyword" | "ai">("keyword");
  const [keywords, setKeywords] = useState("");
  const [replyTemplate, setReplyTemplate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewReply, setPreviewReply] = useState("");
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  useEffect(() => {
    if (rule) {
      setName(rule.name);
      setConnectedAccountId(rule.connectedAccountId);
      setTriggerType(rule.triggerType);
      setKeywords(rule.keywords?.join(", ") || "");
      setReplyTemplate(rule.replyTemplate);
    } else {
      setName("");
      setConnectedAccountId(accounts[0]?.id || "");
      setTriggerType("keyword");
      setKeywords("");
      setReplyTemplate("");
      setPreviewReply("");
    }
  }, [rule, open, accounts]);

  const handlePreview = async () => {
    if (triggerType !== "ai") {
      setPreviewReply(replyTemplate);
      return;
    }

    if (!replyTemplate) {
      toast.error("Enter AI instructions first");
      return;
    }

    try {
      setIsPreviewLoading(true);
      const res = await fetch("/api/ai/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commentText: "Example comment: 'This is amazing, how can I learn more?'",
          instructions: replyTemplate,
          platform: accounts.find(a => a.id === connectedAccountId)?.platform
        })
      });
      const data = await res.json();
      if (data.reply) {
        setPreviewReply(data.reply);
      }
    } catch (error) {
      toast.error("Failed to generate preview");
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!name || !connectedAccountId || !replyTemplate) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setIsSubmitting(true);
      const method = rule ? "PATCH" : "POST";
      const url = rule ? `/api/auto-reply/rules/${rule.id}` : "/api/auto-reply/rules";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          connectedAccountId,
          triggerType,
          keywords: keywords.split(",").map(k => k.trim()).filter(Boolean),
          replyTemplate,
          isActive: true
        })
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to save rule");
      }

      toast.success(rule ? "Rule updated" : "Rule created");
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{rule ? "Edit Rule" : "Create Auto-Reply Rule"}</DialogTitle>
          <DialogDescription>
            Configure how you want to automatically respond to mentions and comments.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Rule Name</Label>
            <Input 
              id="name" 
              placeholder="e.g., Support Keyword Match" 
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="account">Connected Account</Label>
            <Select value={connectedAccountId} onValueChange={(v) => setConnectedAccountId(v || "")}>
              <SelectTrigger>
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.platform} ({account.username || "connected"})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Tabs value={triggerType} onValueChange={(v) => setTriggerType(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="keyword" className="gap-2">
                <Key className="h-4 w-4" /> Keyword
              </TabsTrigger>
              <TabsTrigger value="ai" className="gap-2">
                <Bot className="h-4 w-4" /> AI Generated
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="keyword" className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label htmlFor="keywords">Keywords (comma separated)</Label>
                <Input 
                  id="keywords" 
                  placeholder="support, help, price, info" 
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="template">Reply Template</Label>
                <Textarea 
                  id="template" 
                  placeholder="Thanks for reaching out! Check our docs at..." 
                  value={replyTemplate}
                  onChange={(e) => setReplyTemplate(e.target.value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="ai" className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label htmlFor="ai-context">AI Context / Instructions</Label>
                <Textarea 
                  id="ai-context" 
                  placeholder="Reply in a friendly tone as a social media manager. If they ask about pricing, mention our basic plan starts at $10." 
                  value={replyTemplate}
                  onChange={(e) => setReplyTemplate(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full gap-2" 
                onClick={handlePreview}
                disabled={isPreviewLoading}
              >
                {isPreviewLoading ? "Generating..." : <><Sparkles className="h-4 w-4" /> Preview AI Response</>}
              </Button>
              {previewReply && (
                <div className="p-3 rounded-md bg-muted text-sm italic">
                  <strong>Preview:</strong> {previewReply}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : (rule ? "Save Changes" : "Create Rule")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

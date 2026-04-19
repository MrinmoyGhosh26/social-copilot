"use client";

import { Bot, Key, MessageSquare, Trash2, Edit2, MoreVertical } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { AutoReplyRule } from "./AutoReplyClient";
import { cn } from "@/lib/utils";

interface RuleCardProps {
  rule: AutoReplyRule;
  accounts: { id: string; platform: string; username: string | null }[];
  onEdit: () => void;
  onDelete: () => void;
  onToggle: (active: boolean) => void;
}

export function RuleCard({ rule, accounts, onEdit, onDelete, onToggle }: RuleCardProps) {
  const account = accounts.find(a => a.id === rule.connectedAccountId);

  return (
    <Card className={cn("overflow-hidden transition-all hover:shadow-md", !rule.isActive && "opacity-75")}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Badge variant={rule.triggerType === "ai" ? "default" : "secondary"} className="gap-1 px-2 py-0.5">
            {rule.triggerType === "ai" ? (
              <><Bot className="h-3 w-3" /> AI</>
            ) : (
              <><Key className="h-3 w-3" /> Keyword</>
            )}
          </Badge>
          <Switch 
            checked={rule.isActive} 
            onCheckedChange={onToggle} 
          />
        </div>
        <CardTitle className="line-clamp-1 mt-2">{rule.name}</CardTitle>
      </CardHeader>
      <CardContent className="pb-3 space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MessageSquare className="h-4 w-4" />
          <span className="truncate">
            {account ? `${account.platform} (${account.username || "connected"})` : "Unknown Account"}
          </span>
        </div>
        
        {rule.triggerType === "keyword" && rule.keywords && rule.keywords.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {rule.keywords.map((kw, i) => (
              <Badge key={i} variant="outline" className="text-[10px] px-1.5 py-0">
                {kw}
              </Badge>
            ))}
          </div>
        )}

        <div className="text-sm mt-3 line-clamp-2 bg-muted/50 p-2 rounded italic text-muted-foreground border border-border/50">
          "{rule.triggerType === "ai" ? rule.replyTemplate : rule.replyTemplate}"
        </div>
      </CardContent>
      <CardFooter className="pt-0 flex justify-end gap-2 border-t bg-muted/20 mt-auto">
        <Button variant="ghost" size="icon" onClick={onEdit}>
          <Edit2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}

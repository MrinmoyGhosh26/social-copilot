"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertCircle, CheckCircle2, Link2, MoreVertical, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useRouter } from "next/navigation";

interface PlatformCardProps {
  id: string;
  name: string;
  icon: React.ReactNode;
  isConnected: boolean;
  username?: string;
  avatarUrl?: string;
  expiresAt?: Date;
  needsReauth: boolean;
  connectionId?: string;
}

export function PlatformCard({
  id,
  name,
  icon,
  isConnected,
  username,
  avatarUrl,
  expiresAt,
  needsReauth,
  connectionId,
}: PlatformCardProps) {
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleConnect = () => {
    window.location.href = `/api/oauth/${id}`;
  };

  const handleDisconnect = async () => {
    if (!connectionId) return;
    
    setIsActionLoading(true);
    try {
      const res = await fetch(`/api/accounts/${connectionId}`, {
        method: "DELETE",
      });
      
      if (!res.ok) throw new Error("Failed to disconnect");
      
      toast.success(`Disconnected from ${name}`);
      router.refresh();
    } catch (error) {
      toast.error(`Failed to disconnect from ${name}`);
    } finally {
      setIsActionLoading(false);
    }
  };

  const isExpiringSoon = mounted && expiresAt 
    ? (new Date(expiresAt).getTime() - Date.now()) < 7 * 24 * 60 * 60 * 1000 
    : false;

  return (
    <Card className="overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-xl transition-all duration-300 group">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-accent text-accent-foreground group-hover:scale-110 transition-transform duration-300">
            {icon}
          </div>
          <div>
            <h3 className="font-semibold text-foreground tracking-tight">{name}</h3>
            {isConnected ? (
              <Badge variant="secondary" className="mt-1 bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20 py-0 text-[10px] uppercase font-bold">
                Connected
              </Badge>
            ) : (
              <Badge variant="outline" className="mt-1 text-muted-foreground py-0 text-[10px] uppercase font-bold">
                Not Connected
              </Badge>
            )}
          </div>
        </div>
        
        {isConnected && (
          <DropdownMenu>
            <DropdownMenuTrigger 
              render={
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              } 
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={handleDisconnect}
                disabled={isActionLoading}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Disconnect
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardHeader>
      
      <CardContent className="pb-6">
        {isConnected ? (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/30 border border-border/50">
            <Avatar className="h-10 w-10 border-2 border-background ring-2 ring-primary/10">
              <AvatarImage src={avatarUrl} alt={username} />
              <AvatarFallback className="bg-primary/5 text-primary">
                {username ? username.charAt(0).toUpperCase() : "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{username}</p>
              {needsReauth ? (
                <p className="text-[10px] text-destructive font-bold flex items-center gap-1 mt-0.5">
                  <AlertCircle className="h-3 w-3" />
                  RE-AUTH REQUIRED
                </p>
              ) : (isExpiringSoon && mounted) ? (
                <p className="text-[10px] text-yellow-500 font-bold flex items-center gap-1 mt-0.5">
                  <AlertCircle className="h-3 w-3" />
                  EXPIRES IN {Math.ceil((new Date(expiresAt!).getTime() - Date.now()) / (24 * (60 * 60 * 1000)))} DAYS
                </p>
              ) : (
                <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                  TOKEN ACTIVE
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <Link2 className="h-8 w-8 text-muted-foreground/30 mb-2" />
            <p className="text-xs text-muted-foreground">Connect your {name} account to start scheduling posts.</p>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="pt-0">
        {!isConnected ? (
          <Button 
            onClick={handleConnect} 
            disabled={isActionLoading}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 rounded-xl group"
          >
            Connect Account
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="ml-2"
            >
              →
            </motion.span>
          </Button>
        ) : (
          <Button 
            variant="outline" 
            className="w-full border-destructive/20 text-destructive hover:bg-destructive/10 rounded-xl"
            onClick={handleDisconnect}
            disabled={isActionLoading}
          >
            {needsReauth ? "Re-authorize" : "Disconnect Account"}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

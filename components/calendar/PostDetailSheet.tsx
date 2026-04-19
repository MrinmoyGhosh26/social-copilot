"use client";

import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription,
  SheetFooter
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { 
  Calendar, 
  Trash2, 
  Edit3, 
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface PostDetailSheetProps {
  post: any;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export function PostDetailSheet({ post, isOpen, onClose, onUpdate }: PostDetailSheetProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  if (!post) return null;

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Post deleted successfully");
      onUpdate();
      onClose();
    } catch (error) {
      toast.error("Error deleting post");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = () => {
    // Redirect to compose page with post data
    // In a real app, you'd probably pass the ID and fetch data there
    router.push(`/dashboard/compose?edit=${post.id}`);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "published": return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "scheduled": return <Clock className="h-4 w-4 text-blue-500" />;
      case "failed": return <AlertCircle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={post.status === "published" ? "default" : "outline"}>
              {post.status.toUpperCase()}
            </Badge>
          </div>
          <SheetTitle className="text-xl font-heading">Post Details</SheetTitle>
          <SheetDescription>
            {post.scheduledAt 
              ? `Scheduled for ${format(new Date(post.scheduledAt), "PPP 'at' p")}`
              : post.publishedAt 
                ? `Published on ${format(new Date(post.publishedAt), "PPP 'at' p")}`
                : "No date set"}
          </SheetDescription>
        </SheetHeader>

        <div className="py-6 space-y-6">
          {/* Post Content */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Content</h3>
            <div className="p-4 bg-muted/50 rounded-lg whitespace-pre-wrap border">
              {post.content}
            </div>
          </div>

          {/* Platforms */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Platforms</h3>
            <div className="space-y-2">
              {post.targets?.map((target: any) => (
                <div key={target.id} className="flex items-center justify-between p-2 border rounded-md">
                  <div className="flex items-center gap-2">
                    <span className="capitalize text-sm font-medium">{target.platform}</span>
                    {getStatusIcon(target.status)}
                  </div>
                  {target.platformPostId && (
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Media (if any) */}
          {post.mediaAssets?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">Media Assets</h3>
              <div className="grid grid-cols-2 gap-2">
                {post.mediaAssets.map((asset: any) => (
                  <div key={asset.id} className="aspect-square relative rounded-md overflow-hidden border">
                    <img 
                      src={asset.url} 
                      alt="Asset" 
                      className="object-cover w-full h-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <SheetFooter className="absolute bottom-0 left-0 right-0 p-6 bg-background border-t grid grid-cols-3 gap-2">
          <Button variant="outline" onClick={handleEdit}>
            <Edit3 className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="outline" onClick={handleEdit}>
            <Calendar className="mr-2 h-4 w-4" />
            Reschedule
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

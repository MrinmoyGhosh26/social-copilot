"use client";

import { PostCard } from "./PostCard";
import { Info } from "lucide-react";

interface PostsViewProps {
  posts: any[];
  onPostClick: (post: any) => void;
}

export function PostsView({ posts, onPostClick }: PostsViewProps) {
  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed rounded-xl bg-card/50 text-muted-foreground gap-4">
        <div className="p-4 bg-muted rounded-full">
          <Info className="h-8 w-8 opacity-20" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground">No posts found</h3>
          <p className="text-sm">Try adjusting your filters or selecting a different month.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {posts.map((post) => (
        <PostCard 
          key={post.id} 
          post={post} 
          onClick={() => onPostClick(post)} 
        />
      ))}
    </div>
  );
}

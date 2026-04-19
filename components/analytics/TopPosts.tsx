"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { MessageSquare, Briefcase, Globe, Image as ImageIcon, Video, Type } from "lucide-react"

interface TopPostsProps {
  posts: any[]
}

const platformIcons: Record<string, any> = {
  twitter: MessageSquare,
  linkedin: Briefcase,
  facebook: Globe,
  instagram: ImageIcon,
  youtube: Video,
}


export function TopPosts({ posts }: TopPostsProps) {
  return (
    <Card className="col-span-4 lg:col-span-7">
      <CardHeader>
        <CardTitle>Top Performing Posts</CardTitle>
        <CardDescription>
          Your most engaging content in the selected period
        </CardDescription>
      </CardHeader>
      <CardContent>
        {posts.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center text-muted-foreground">
            No data available for this period
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Post Preview</TableHead>
                <TableHead>Platform</TableHead>
                <TableHead className="text-right">Impressions</TableHead>
                <TableHead className="text-right">Engagement</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post) => {
                const Icon = platformIcons[post.platform] || Type
                return (
                  <TableRow key={post.id}>
                    <TableCell className="max-w-[300px] truncate font-medium">
                      {post.content}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <span className="capitalize">{post.platform}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {post.impressions?.toLocaleString() || 0}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {post.engagement?.toLocaleString() || 0}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {post.publishedAt ? format(new Date(post.publishedAt), "MMM d, yyyy") : "N/A"}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

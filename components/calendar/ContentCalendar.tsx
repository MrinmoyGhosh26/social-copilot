"use client";

import { useState, useMemo, useEffect } from "react";
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addWeeks, 
  subWeeks,
  addDays,
  subDays,
  startOfDay,
  eachHourOfInterval,
  isToday
} from "date-fns";
import { 
  ChevronLeft, 
  ChevronRight, 
  LayoutGrid, 
  LayoutList, 
  CalendarDays,
  Calendar as CalendarIcon,
  Plus,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PostChip } from "./PostChip";
import { PostDetailSheet } from "./PostDetailSheet";
import { PostsView } from "./PostsView";
import { useRouter } from "next/navigation";

type ViewType = "month" | "week" | "day";
type ViewMode = "calendar" | "posts";
type FilterStatus = "all" | "draft" | "scheduled" | "published" | "failed";

export function ContentCalendar() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewType>("month");
  const [viewMode, setViewMode] = useState<ViewMode>("calendar");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Calculate summary stats
  const stats = useMemo(() => {
    return {
      scheduled: posts.filter(p => p.status === "scheduled").length,
      published: posts.filter(p => p.status === "published").length,
    };
  }, [posts]);

  // Filter posts for the grid view
  const filteredPosts = useMemo(() => {
    if (filterStatus === "all") return posts;
    return posts.filter(p => p.status === filterStatus);
  }, [posts, filterStatus]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const monthStr = format(currentDate, "yyyy-MM");
      const res = await fetch(`/api/posts?month=${monthStr}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setPosts(data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [currentDate]);

  const handleNext = () => {
    if (view === "month") setCurrentDate(addMonths(currentDate, 1));
    else if (view === "week") setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, 1));
  };

  const handlePrev = () => {
    if (view === "month") setCurrentDate(subMonths(currentDate, 1));
    else if (view === "week") setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(subDays(currentDate, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const openPostDetail = (post: any) => {
    setSelectedPost(post);
    setIsSheetOpen(true);
  };

  // --- Renderers ---

  const renderHeader = () => {
    const viewLabels = {
      month: format(currentDate, "MMMM yyyy"),
      week: `Week of ${format(startOfWeek(currentDate), "MMM d")}`,
      day: format(currentDate, "EEEE, MMMM d")
    };

    return (
      <div className="space-y-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold font-heading">Content Calendar</h1>
            <div className="flex items-center bg-muted/50 rounded-lg p-1 border">
              <Button 
                variant={viewMode === "calendar" ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setViewMode("calendar")}
                className="h-8 gap-2 rounded-md"
              >
                <CalendarIcon className="h-4 w-4" />
                <span className="text-sm font-medium">Calendar View</span>
              </Button>
              <Button 
                variant={viewMode === "posts" ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setViewMode("posts")}
                className="h-8 gap-2 rounded-md"
              >
                <LayoutGrid className="h-4 w-4" />
                <span className="text-sm font-medium">Posts View</span>
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-4 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <span className="flex items-center gap-2">
                SUMMARY
              </span>
              <span className="flex items-center gap-2 border-l pl-4">
                <span className="h-2 w-2 rounded-full bg-purple-500" />
                {stats.scheduled} SCHEDULED
              </span>
              <span className="flex items-center gap-2 border-l pl-4">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                {stats.published} PUBLISHED
              </span>
            </div>
            <Button onClick={() => router.push("/dashboard/compose")} className="rounded-xl px-6">
              <Plus className="mr-2 h-4 w-4" />
              New Post
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          {viewMode === "calendar" ? (
            <div className="flex items-center gap-4">
              <p className="text-lg font-semibold text-foreground min-w-[160px]">
                {viewLabels[view]}
              </p>
              <div className="flex items-center bg-muted/50 rounded-lg p-1 border">
                <Button variant="ghost" size="icon" onClick={handlePrev} className="h-8 w-8">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="ghost" className="h-8 text-xs font-semibold px-3" onClick={handleToday}>
                  Today
                </Button>
                <Button variant="ghost" size="icon" onClick={handleNext} className="h-8 w-8">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {(["all", "draft", "scheduled", "published", "failed"] as FilterStatus[]).map((status) => (
                <Button
                  key={status}
                  variant={filterStatus === status ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setFilterStatus(status)}
                  className={cn(
                    "h-8 px-4 rounded-full capitalize text-xs font-semibold transition-all",
                    filterStatus === status ? "bg-secondary shadow-sm" : "text-muted-foreground"
                  )}
                >
                  {status} 
                  <span className="ml-1.5 opacity-60">
                    {status === "all" ? posts.length : posts.filter(p => p.status === status).length}
                  </span>
                </Button>
              ))}
            </div>
          )}

          {viewMode === "calendar" && (
            <div className="flex items-center bg-muted/50 rounded-lg p-1 border">
              <Button 
                variant={view === "month" ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setView("month")}
                className="h-8 gap-2 rounded-md"
              >
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">Month</span>
              </Button>
              <Button 
                variant={view === "week" ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setView("week")}
                className="h-8 gap-2 rounded-md"
              >
                <LayoutList className="h-4 w-4" />
                <span className="hidden sm:inline">Week</span>
              </Button>
              <Button 
                variant={view === "day" ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setView("day")}
                className="h-8 gap-2 rounded-md"
              >
                <CalendarDays className="h-4 w-4" />
                <span className="hidden sm:inline">Day</span>
              </Button>
            </div>
          )}

          {viewMode === "posts" && (
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-muted/30 px-3 py-1.5 rounded-full border">
              <Info className="h-3 w-3" />
              Showing {filteredPosts.length} posts for {format(currentDate, "MMMM yyyy")}
            </div>
          )}
        </div>
      </div>
    );
  };
  const renderMonthView = () => {
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));
    const days = eachDayOfInterval({ start, end });
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    return (
      <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
        <div className="grid grid-cols-7 border-b">
          {weekDays.map(day => (
            <div key={day} className="py-2 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day, idx) => {
            const dayPosts = posts.filter(p => p.scheduledAt && isSameDay(new Date(p.scheduledAt), day));
            const isSelectedMonth = isSameMonth(day, currentDate);
            
            return (
              <div 
                key={day.toISOString()} 
                className={cn(
                  "min-h-[120px] border-r border-b p-2 transition-colors",
                  !isSelectedMonth && "bg-muted/10 opacity-50",
                  isSelectedMonth && "hover:bg-muted/5",
                  idx % 7 === 6 && "border-r-0"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={cn(
                    "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                    isToday(day) ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                  )}>
                    {format(day, "d")}
                  </span>
                </div>
                <div className="space-y-1 overflow-y-auto max-h-[80px] scrollbar-hide">
                  {dayPosts.map(post => (
                    <PostChip 
                      key={post.id} 
                      post={post} 
                      onClick={() => openPostDetail(post)} 
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const start = startOfWeek(currentDate);
    const end = endOfWeek(currentDate);
    const days = eachDayOfInterval({ start, end });
    const hours = eachHourOfInterval({ 
      start: startOfDay(currentDate), 
      end: addDays(startOfDay(currentDate), 1) 
    }).slice(0, 24);

    return (
      <div className="border rounded-xl bg-card overflow-x-auto shadow-sm">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b sticky top-0 bg-card z-10">
            <div className="border-r"></div>
            {days.map(day => (
              <div key={day.toISOString()} className={cn(
                "py-3 text-center border-r last:border-r-0",
                isToday(day) && "bg-primary/5"
              )}>
                <div className="text-xs font-semibold text-muted-foreground uppercase">{format(day, "EEE")}</div>
                <div className={cn(
                  "text-lg font-bold",
                  isToday(day) ? "text-primary" : "text-foreground"
                )}>{format(day, "d")}</div>
              </div>
            ))}
          </div>
          <div className="relative">
            {hours.map(hour => (
              <div key={hour.toISOString()} className="grid grid-cols-[80px_repeat(7,1fr)] border-b last:border-b-0 min-h-[60px]">
                <div className="border-r pt-2 px-2 text-[10px] text-muted-foreground font-medium text-right uppercase">
                  {format(hour, "ha")}
                </div>
                {days.map(day => {
                  const hourPosts = posts.filter(p => {
                    const postDate = new Date(p.scheduledAt);
                    return isSameDay(postDate, day) && postDate.getHours() === hour.getHours();
                  });
                  return (
                    <div key={`${day.toISOString()}-${hour.toISOString()}`} className="border-r last:border-r-0 p-1 relative group hover:bg-muted/5 transition-colors">
                      {hourPosts.map(post => (
                        <PostChip 
                          key={post.id} 
                          post={post} 
                          onClick={() => openPostDetail(post)} 
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    const hours = eachHourOfInterval({ 
      start: startOfDay(currentDate), 
      end: addDays(startOfDay(currentDate), 1) 
    }).slice(0, 24);

    return (
      <div className="border rounded-xl bg-card shadow-sm overflow-hidden">
        <div className="grid grid-cols-[100px_1fr] border-b bg-muted/30">
          <div className="p-4 text-sm font-semibold text-muted-foreground uppercase text-right border-r">Time</div>
          <div className="p-4 text-sm font-semibold text-muted-foreground uppercase">Posts</div>
        </div>
        <div className="divide-y">
          {hours.map(hour => {
            const hourPosts = posts.filter(p => {
              const postDate = new Date(p.scheduledAt);
              return isSameDay(postDate, currentDate) && postDate.getHours() === hour.getHours();
            });

            return (
              <div key={hour.toISOString()} className="grid grid-cols-[100px_1fr] min-h-[80px]">
                <div className="p-4 border-r text-xs font-bold text-muted-foreground text-right">
                  {format(hour, "h:mm a")}
                </div>
                <div className="p-2 flex flex-wrap gap-2">
                  {hourPosts.map(post => (
                    <div key={post.id} className="w-[250px]">
                      <PostChip 
                        post={post} 
                        onClick={() => openPostDetail(post)} 
                      />
                    </div>
                  ))}
                  {hourPosts.length === 0 && (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 italic text-sm">
                      Free slot
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-background/50 p-4 sm:p-6">
      {renderHeader()}
      
      <div className="flex-1 overflow-auto custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-64 border rounded-xl bg-card/50">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
              Loading calendar...
            </span>
          </div>
        ) : (
          <>
            {viewMode === "calendar" ? (
              <>
                {view === "month" && renderMonthView()}
                {view === "week" && renderWeekView()}
                {view === "day" && renderDayView()}
              </>
            ) : (
              <PostsView 
                posts={filteredPosts} 
                onPostClick={openPostDetail} 
              />
            )}
          </>
        )}
      </div>

      <PostDetailSheet 
        post={selectedPost} 
        isOpen={isSheetOpen} 
        onClose={() => setIsSheetOpen(false)}
        onUpdate={fetchPosts}
      />
    </div>
  );
}

"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { format, subDays, startOfDay, endOfDay } from "date-fns"
import { Calendar as CalendarIcon, Download, Filter, RefreshCw } from "lucide-react"
import { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AnalyticsOverview } from "./AnalyticsOverview"
import { EngagementChart } from "./EngagementChart"
import { PlatformBreakdown } from "./PlatformBreakdown"
import { TopPosts } from "./TopPosts"
import { toast } from "sonner"

export function AnalyticsClient() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [platform, setPlatform] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [data, setData] = useState<any>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (date?.from) params.set("startDate", date.from.toISOString())
      if (date?.to) params.set("endDate", date.to.toISOString())
      if (platform !== "all") params.set("platform", platform)

      const response = await fetch(`/api/analytics?${params.toString()}`)
      if (!response.ok) throw new Error("Failed to fetch analytics")
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error(error)
      toast.error("Failed to load analytics data")
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const params = new URLSearchParams()
      if (date?.from) params.set("startDate", date.from.toISOString())
      if (date?.to) params.set("endDate", date.to.toISOString())
      if (platform !== "all") params.set("platform", platform)

      const response = await fetch(`/api/analytics/export?${params.toString()}`)
      
      if (response.status === 403) {
        const result = await response.json()
        if (result.upgradeRequired) {
          toast.error("CSV Export is only available on the Business plan.", {
            description: "Upgrade your plan to unlock this feature.",
            action: {
              label: "Upgrade",
              onClick: () => router.push("/settings/billing"),
            },
          })
          return
        }
      }

      if (!response.ok) throw new Error("Export failed")

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `analytics-export-${format(new Date(), "yyyy-MM-dd")}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
      toast.success("Analytics exported successfully")
    } catch (error) {
      console.error(error)
      toast.error("Failed to export analytics")
    } finally {
      setExporting(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [date, platform])

  if (loading && !data) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-[260px] justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                />
              }
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date?.from ? (
                date.to ? (
                  <>
                    {format(date.from, "LLL dd, y")}-{" "}
                    {format(date.to, "LLL dd, y")}
                  </>
                ) : (
                  format(date.from, "LLL dd, y")
                )
              ) : (
                <span>Pick a date</span>
              )}
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>

          <Select value={platform} onValueChange={(val) => setPlatform(val || "all")}>
            <SelectTrigger className="w-[160px]">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <SelectValue placeholder="Platform" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="twitter">Twitter/X</SelectItem>
              <SelectItem value="linkedin">LinkedIn</SelectItem>
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="ghost" size="icon" onClick={fetchData} disabled={loading}>
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </Button>
        </div>

        <Button 
          variant="outline" 
          onClick={handleExport} 
          disabled={exporting}
          className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 hover:text-amber-700 border-amber-500/20"
        >
          {exporting ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Export CSV (Business)
        </Button>
      </div>

      {!data && !loading ? (
        <div className="flex h-[400px] items-center justify-center rounded-lg border border-dashed">
          <p className="text-muted-foreground">No data found for the selected filters.</p>
        </div>
      ) : (
        <>
          <AnalyticsOverview overview={data.overview} />
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <EngagementChart data={data.chartData} />
            <PlatformBreakdown data={data.platformBreakdown} />
          </div>

          <div className="grid gap-4">
            <TopPosts posts={data.topPosts} />
          </div>
        </>
      )}
    </div>
  )
}

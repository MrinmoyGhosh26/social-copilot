"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpRight, ArrowDownRight, Users, Eye, MousePointer2, Percent } from "lucide-react"
import { cn } from "@/lib/utils"

interface AnalyticsOverviewProps {
  overview: {
    impressions: { value: number; change: number }
    engagement: { value: number; change: number }
    reach: { value: number; change: number }
    engagementRate: { value: number; change: number }
  }
}

export function AnalyticsOverview({ overview }: AnalyticsOverviewProps) {
  const metrics = [
    {
      title: "Total Impressions",
      value: overview.impressions.value.toLocaleString(),
      change: overview.impressions.change,
      icon: Eye,
      suffix: "",
    },
    {
      title: "Total Engagement",
      value: overview.engagement.value.toLocaleString(),
      change: overview.engagement.change,
      icon: MousePointer2,
      suffix: "",
    },
    {
      title: "Total Reach",
      value: overview.reach.value.toLocaleString(),
      change: overview.reach.change,
      icon: Users,
      suffix: "",
    },
    {
      title: "Engagement Rate",
      value: (overview.engagementRate.value * 100).toFixed(2),
      change: overview.engagementRate.change,
      icon: Percent,
      suffix: "%",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
            <metric.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metric.value}
              {metric.suffix}
            </div>
            <p className="text-xs text-muted-foreground">
              <span
                className={cn(
                  "mr-1 inline-flex items-center font-medium",
                  metric.change >= 0 ? "text-emerald-500" : "text-rose-500"
                )}
              >
                {metric.change >= 0 ? (
                  <ArrowUpRight className="mr-0.5 h-3 w-3" />
                ) : (
                  <ArrowDownRight className="mr-0.5 h-3 w-3" />
                )}
                {Math.abs(metric.change).toFixed(1)}%
              </span>
              from previous period
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

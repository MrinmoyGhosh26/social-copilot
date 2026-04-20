"use client"

import { Pie, PieChart, Cell, ResponsiveContainer, Legend } from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface PlatformBreakdownProps {
  data: { name: string; value: number }[]
}

const chartConfig = {
  value: {
    label: "Engagement",
  },
  twitter: {
    label: "Twitter/X",
    color: "#1DA1F2",
  },
  linkedin: {
    label: "LinkedIn",
    color: "#0A66C2",
  },
  facebook: {
    label: "Facebook",
    color: "#1877F2",
  },
  instagram: {
    label: "Instagram",
    color: "#E4405F",
  },
  youtube: {
    label: "YouTube",
    color: "#FF0000",
  },
  tiktok: {
    label: "TikTok",
    color: "#000000",
  },
} satisfies ChartConfig

export function PlatformBreakdown({ data }: PlatformBreakdownProps) {
  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>Platform Breakdown</CardTitle>
        <CardDescription>
          Engagement distribution by platform
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[300px] w-full pt-4">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={60}
              outerRadius={80}
              strokeWidth={5}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={(chartConfig[entry.name as keyof typeof chartConfig] as any)?.color || "hsl(var(--primary))"} 
                />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

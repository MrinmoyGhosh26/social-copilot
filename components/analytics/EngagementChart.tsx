"use client"

import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface EngagementChartProps {
  data: any[]
}

const chartConfig = {
  engagement: {
    label: "Total Engagement",
    color: "hsl(var(--primary))",
  },
  twitterEngagement: {
    label: "Twitter/X",
    color: "#1DA1F2",
  },
  linkedinEngagement: {
    label: "LinkedIn",
    color: "#0A66C2",
  },
  facebookEngagement: {
    label: "Facebook",
    color: "#1877F2",
  },
  instagramEngagement: {
    label: "Instagram",
    color: "#E4405F",
  },
} satisfies ChartConfig

export function EngagementChart({ data }: EngagementChartProps) {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Engagement Over Time</CardTitle>
        <CardDescription>
          Daily engagement across all platforms
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[300px] w-full pt-4">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <LineChart
            data={data}
            margin={{
              left: 12,
              right: 12,
              top: 12,
              bottom: 12,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted/50" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `${value}`}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel indicator="line" />}
            />
            <Line
              type="monotone"
              dataKey="engagement"
              stroke="var(--color-engagement)"
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                strokeWidth: 0,
              }}
            />
            <Line
              type="monotone"
              dataKey="twitterEngagement"
              stroke="var(--color-twitterEngagement)"
              strokeWidth={1.5}
              strokeDasharray="5 5"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="linkedinEngagement"
              stroke="var(--color-linkedinEngagement)"
              strokeWidth={1.5}
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

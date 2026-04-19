import { Metadata } from "next"
import { AnalyticsClient } from "@/components/analytics/AnalyticsClient"

export const metadata: Metadata = {
  title: "Analytics | Social Copilot",
  description: "Track your social media performance across all platforms.",
}

export default function AnalyticsPage() {
  return (
    <div className="flex flex-1 flex-col min-h-screen">
      <header className="flex items-center justify-between px-8 py-5 border-b border-border">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Monitor your engagement and reach metrics across all connected accounts.</p>
        </div>
      </header>
      <main className="flex-1 p-8">
        <AnalyticsClient />
      </main>
    </div>
  )
}


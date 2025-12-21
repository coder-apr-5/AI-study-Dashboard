"use client"

import { useMemo } from "react"
import { Area, AreaChart, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { DailyProgress } from "@/lib/types"

interface CompletionTrendChartProps {
  dailyProgress: DailyProgress[]
}

export function CompletionTrendChart({ dailyProgress }: CompletionTrendChartProps) {
  const chartData = useMemo(() => {
    const last14Days = []
    let cumulativeCompleted = 0

    // Sort by date ascending
    const sortedProgress = [...dailyProgress].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    for (let i = 13; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      const dayData = sortedProgress.find((p) => p.date === dateStr)

      if (dayData) {
        cumulativeCompleted += dayData.chapters_completed
      }

      last14Days.push({
        day: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        completed: cumulativeCompleted,
      })
    }
    return last14Days
  }, [dailyProgress])

  const chartConfig = {
    completed: {
      label: "Chapters Completed",
      color: "hsl(var(--chart-3))",
    },
  }

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval={1} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
          <ChartTooltip content={<ChartTooltipContent formatter={(value) => <span>{value} chapters total</span>} />} />
          <Area
            type="monotone"
            dataKey="completed"
            stroke="hsl(var(--chart-3))"
            strokeWidth={2}
            fill="url(#colorCompleted)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

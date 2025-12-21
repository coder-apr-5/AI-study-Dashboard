"use client"

import { useMemo } from "react"
import { Area, AreaChart, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { DailyProgress } from "@/lib/types"

interface WeeklyTrendChartProps {
  dailyProgress: DailyProgress[]
}

export function WeeklyTrendChart({ dailyProgress }: WeeklyTrendChartProps) {
  const chartData = useMemo(() => {
    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      const dayData = dailyProgress.find((p) => p.date === dateStr)
      last7Days.push({
        day: date.toLocaleDateString("en-US", { weekday: "short" }),
        hours: dayData ? Math.round((dayData.study_minutes / 60) * 10) / 10 : 0,
        tasks: dayData?.tasks_completed || 0,
      })
    }
    return last7Days
  }, [dailyProgress])

  const chartConfig = {
    hours: {
      label: "Study Hours",
      color: "hsl(var(--chart-1))",
    },
  }

  return (
    <ChartContainer config={chartConfig} className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}h`} />
          <ChartTooltip content={<ChartTooltipContent formatter={(value) => <span>{value} hours studied</span>} />} />
          <Area type="monotone" dataKey="hours" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#colorHours)" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

"use client"

import { useMemo } from "react"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { DailyProgress } from "@/lib/types"

interface DailyStudyChartProps {
  dailyProgress: DailyProgress[]
}

export function DailyStudyChart({ dailyProgress }: DailyStudyChartProps) {
  const chartData = useMemo(() => {
    const last14Days = []
    for (let i = 13; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      const dayData = dailyProgress.find((p) => p.date === dateStr)
      last14Days.push({
        day: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        hours: dayData ? Math.round((dayData.study_minutes / 60) * 10) / 10 : 0,
      })
    }
    return last14Days
  }, [dailyProgress])

  const chartConfig = {
    hours: {
      label: "Hours",
      color: "hsl(var(--chart-1))",
    },
  }

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval={1} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}h`} />
          <ChartTooltip content={<ChartTooltipContent formatter={(value) => <span>{value} hours</span>} />} />
          <Bar dataKey="hours" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

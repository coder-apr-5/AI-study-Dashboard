"use client"

import { useMemo } from "react"
import { Line, LineChart, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { DailyProgress } from "@/lib/types"

interface ProductivityChartProps {
  dailyProgress: DailyProgress[]
}

export function ProductivityChart({ dailyProgress }: ProductivityChartProps) {
  const chartData = useMemo(() => {
    const last14Days = []
    for (let i = 13; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]
      const dayData = dailyProgress.find((p) => p.date === dateStr)
      last14Days.push({
        day: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: dayData ? dayData.productivity_score : 0,
      })
    }
    return last14Days
  }, [dailyProgress])

  const chartConfig = {
    score: {
      label: "Productivity",
      color: "hsl(var(--chart-2))",
    },
  }

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval={1} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} domain={[0, 10]} />
          <ChartTooltip content={<ChartTooltipContent formatter={(value) => <span>Score: {value}/10</span>} />} />
          <Line
            type="monotone"
            dataKey="score"
            stroke="hsl(var(--chart-2))"
            strokeWidth={2}
            dot={{ fill: "hsl(var(--chart-2))", r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

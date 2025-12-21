"use client"

import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface SubjectStat {
  name: string
  easyCount: number
  mediumCount: number
  hardCount: number
}

interface DifficultyChartProps {
  subjects: SubjectStat[]
}

export function DifficultyChart({ subjects }: DifficultyChartProps) {
  if (subjects.length === 0) {
    return <div className="flex items-center justify-center h-[250px] text-muted-foreground">No data available</div>
  }

  const chartConfig = {
    easy: { label: "Easy", color: "#22c55e" },
    medium: { label: "Medium", color: "#f59e0b" },
    hard: { label: "Hard", color: "#ef4444" },
  }

  const data = subjects.map((s) => ({
    name: s.name.length > 10 ? s.name.substring(0, 10) + "..." : s.name,
    easy: s.easyCount,
    medium: s.mediumCount,
    hard: s.hardCount,
  }))

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Legend />
          <Bar dataKey="easy" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} />
          <Bar dataKey="medium" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
          <Bar dataKey="hard" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

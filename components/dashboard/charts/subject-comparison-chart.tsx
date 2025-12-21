"use client"

import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface SubjectStat {
  name: string
  color: string
  total: number
  completed: number
  percentage: number
}

interface SubjectComparisonChartProps {
  subjects: SubjectStat[]
}

export function SubjectComparisonChart({ subjects }: SubjectComparisonChartProps) {
  if (subjects.length === 0) {
    return <div className="flex items-center justify-center h-[250px] text-muted-foreground">No subjects added yet</div>
  }

  const chartConfig = subjects.reduce(
    (acc, subject, index) => {
      acc[`subject-${index}`] = { label: subject.name, color: subject.color }
      return acc
    },
    {} as Record<string, { label: string; color: string }>,
  )

  const data = subjects.map((s) => ({
    name: s.name.length > 12 ? s.name.substring(0, 12) + "..." : s.name,
    fullName: s.name,
    completed: s.completed,
    remaining: s.total - s.completed,
    total: s.total,
    color: s.color,
  }))

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 20 }}>
          <XAxis type="number" tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="name" width={80} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name, props) => (
                  <span>
                    {props.payload.fullName}: {props.payload.completed}/{props.payload.total} chapters
                  </span>
                )}
              />
            }
          />
          <Bar dataKey="completed" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

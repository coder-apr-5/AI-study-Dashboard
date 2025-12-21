"use client"

import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface SubjectData {
  name: string
  total: number
  completed: number
  color: string
  percentage: number
}

interface SubjectProgressChartProps {
  subjects: SubjectData[]
}

export function SubjectProgressChart({ subjects }: SubjectProgressChartProps) {
  if (subjects.length === 0) {
    return <div className="flex items-center justify-center h-[200px] text-muted-foreground">No subjects added yet</div>
  }

  const chartConfig = subjects.reduce(
    (acc, subject, index) => {
      acc[`subject-${index}`] = {
        label: subject.name,
        color: subject.color,
      }
      return acc
    },
    {} as Record<string, { label: string; color: string }>,
  )

  return (
    <ChartContainer config={chartConfig} className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={subjects} layout="vertical" margin={{ left: 0, right: 20 }}>
          <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <YAxis type="category" dataKey="name" width={80} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, _name, props) => (
                  <span>
                    {props.payload.completed}/{props.payload.total} chapters ({value}%)
                  </span>
                )}
              />
            }
          />
          <Bar dataKey="percentage" radius={[0, 4, 4, 0]}>
            {subjects.map((subject, index) => (
              <Cell key={`cell-${index}`} fill={subject.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}

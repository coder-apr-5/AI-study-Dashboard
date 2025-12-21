"use client"

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface SubjectData {
  name: string
  total: number
  completed: number
  color: string
  percentage: number
}

interface TimeDistributionChartProps {
  subjects: SubjectData[]
}

export function TimeDistributionChart({ subjects }: TimeDistributionChartProps) {
  if (subjects.length === 0) {
    return <div className="flex items-center justify-center h-[200px] text-muted-foreground">No data available</div>
  }

  const data = subjects.map((s) => ({
    name: s.name,
    value: s.total || 1,
    color: s.color,
  }))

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
        <PieChart>
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name) => (
                  <span>
                    {name}: {value} chapters
                  </span>
                )}
              />
            }
          />
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap justify-center gap-3 mt-4">
        {subjects.map((subject) => (
          <div key={subject.name} className="flex items-center gap-1.5 text-xs">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: subject.color }} />
            <span className="text-muted-foreground">{subject.name}</span>
          </div>
        ))}
      </div>
    </ChartContainer>
  )
}

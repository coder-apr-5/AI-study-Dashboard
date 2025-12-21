"use client"

import { useMemo } from "react"
import type { DailyProgress } from "@/lib/types"

interface HeatmapChartProps {
  dailyProgress: DailyProgress[]
}

export function HeatmapChart({ dailyProgress }: HeatmapChartProps) {
  const heatmapData = useMemo(() => {
    const weeks = []
    const today = new Date()

    for (let week = 3; week >= 0; week--) {
      const weekData = []
      for (let day = 0; day < 7; day++) {
        const date = new Date(today)
        date.setDate(date.getDate() - (week * 7 + (6 - day)))
        const dateStr = date.toISOString().split("T")[0]
        const progress = dailyProgress.find((p) => p.date === dateStr)

        weekData.push({
          date: dateStr,
          dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
          hours: progress ? Math.round((progress.study_minutes / 60) * 10) / 10 : 0,
          intensity: progress ? Math.min(progress.study_minutes / 240, 1) : 0, // Max 4 hours = full intensity
        })
      }
      weeks.push(weekData)
    }

    return weeks
  }, [dailyProgress])

  const getIntensityColor = (intensity: number) => {
    if (intensity === 0) return "bg-muted"
    if (intensity < 0.25) return "bg-green-200 dark:bg-green-900"
    if (intensity < 0.5) return "bg-green-300 dark:bg-green-700"
    if (intensity < 0.75) return "bg-green-400 dark:bg-green-600"
    return "bg-green-500 dark:bg-green-500"
  }

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  return (
    <div className="space-y-4">
      <div className="flex gap-1">
        <div className="w-10" /> {/* Spacer for day labels */}
        {heatmapData.map((week, weekIndex) => (
          <div key={weekIndex} className="flex-1 text-center text-xs text-muted-foreground">
            {weekIndex === 0 ? "4w ago" : weekIndex === 3 ? "This week" : ""}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1">
        {days.map((day, dayIndex) => (
          <div key={day} className="flex items-center gap-1">
            <div className="w-10 text-xs text-muted-foreground">{day}</div>
            {heatmapData.map((week, weekIndex) => {
              const dayData = week[dayIndex]
              return (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={`flex-1 aspect-square rounded-sm ${getIntensityColor(dayData.intensity)} transition-colors`}
                  title={`${dayData.date}: ${dayData.hours}h`}
                />
              )
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-0.5">
          <div className="w-3 h-3 rounded-sm bg-muted" />
          <div className="w-3 h-3 rounded-sm bg-green-200 dark:bg-green-900" />
          <div className="w-3 h-3 rounded-sm bg-green-300 dark:bg-green-700" />
          <div className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-600" />
          <div className="w-3 h-3 rounded-sm bg-green-500" />
        </div>
        <span>More</span>
      </div>
    </div>
  )
}

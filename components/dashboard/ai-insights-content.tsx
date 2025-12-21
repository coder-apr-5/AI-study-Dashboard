"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Sparkles,
  AlertCircle,
  Lightbulb,
  Zap,
  Trophy,
  X,
  RefreshCw,
  Loader2,
  Brain,
  TrendingUp,
  Clock,
  Target,
} from "lucide-react"
import type { Profile, AIInsight, Subject, Chapter, Task, DailyProgress } from "@/lib/types"

interface AIInsightsContentProps {
  userId: string
  profile: Profile
  insights: AIInsight[]
  subjects: Subject[]
  chapters: Chapter[]
  tasks: Task[]
  dailyProgress: DailyProgress[]
}

export function AIInsightsContent({
  userId,
  profile,
  insights: initialInsights,
  subjects,
  chapters,
  tasks,
  dailyProgress,
}: AIInsightsContentProps) {
  const router = useRouter()
  const [insights, setInsights] = useState(initialInsights)
  const [isGenerating, setIsGenerating] = useState(false)

  const stats = {
    totalChapters: chapters.length,
    completedChapters: chapters.filter((c) => c.status === "completed").length,
    totalTasks: tasks.length,
    completedTasks: tasks.filter((t) => t.status === "completed").length,
    avgStudyMinutes:
      dailyProgress.length > 0
        ? Math.round(dailyProgress.reduce((acc, p) => acc + p.study_minutes, 0) / dailyProgress.length)
        : 0,
    currentStreak: profile.current_streak,
  }

  const handleDismissInsight = async (insightId: string) => {
    const supabase = createClient()
    setInsights((prev) => prev.filter((i) => i.id !== insightId))
    await supabase.from("ai_insights").update({ is_dismissed: true }).eq("id", insightId)
  }

  const handleGenerateInsights = async () => {
    setIsGenerating(true)

    try {
      const response = await fetch("/api/ai/generate-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, stats, subjects, chapters }),
      })

      if (response.ok) {
        const { insights: newInsights } = await response.json()
        setInsights((prev) => [...newInsights, ...prev])
        router.refresh()
      }
    } catch (error) {
      console.error("Failed to generate insights:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertCircle className="h-5 w-5 text-amber-500" />
      case "suggestion":
        return <Lightbulb className="h-5 w-5 text-blue-500" />
      case "motivation":
        return <Trophy className="h-5 w-5 text-purple-500" />
      case "tip":
        return <Zap className="h-5 w-5 text-green-500" />
      default:
        return <Sparkles className="h-5 w-5" />
    }
  }

  const getInsightBg = (type: string) => {
    switch (type) {
      case "warning":
        return "border-amber-500/20 bg-amber-500/5"
      case "suggestion":
        return "border-blue-500/20 bg-blue-500/5"
      case "motivation":
        return "border-purple-500/20 bg-purple-500/5"
      case "tip":
        return "border-green-500/20 bg-green-500/5"
      default:
        return ""
    }
  }

  const activeInsights = insights.filter((i) => !i.is_dismissed)
  const dismissedInsights = insights.filter((i) => i.is_dismissed)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Brain className="h-7 w-7" />
            AI Insights
          </h1>
          <p className="text-muted-foreground">Personalized recommendations powered by AI</p>
        </div>
        <Button onClick={handleGenerateInsights} disabled={isGenerating}>
          {isGenerating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Generate New Insights
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Target className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {stats.totalChapters > 0 ? Math.round((stats.completedChapters / stats.totalChapters) * 100) : 0}%
                </p>
                <p className="text-xs text-muted-foreground">Syllabus Done</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.completedTasks}</p>
                <p className="text-xs text-muted-foreground">Tasks Done</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Clock className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{Math.round((stats.avgStudyMinutes / 60) * 10) / 10}h</p>
                <p className="text-xs text-muted-foreground">Avg Daily</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <Sparkles className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.currentStreak}</p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Active Insights
          </CardTitle>
          <CardDescription>{activeInsights.length} personalized recommendations for you</CardDescription>
        </CardHeader>
        <CardContent>
          {activeInsights.length > 0 ? (
            <div className="space-y-4">
              {activeInsights.map((insight) => (
                <div key={insight.id} className={`relative p-4 rounded-lg border ${getInsightBg(insight.type)}`}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() => handleDismissInsight(insight.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <div className="flex gap-4 pr-8">
                    <div className="shrink-0 mt-0.5">{getInsightIcon(insight.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{insight.title}</h4>
                        <Badge variant="secondary" className="text-xs capitalize">
                          {insight.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{insight.message}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(insight.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-medium mb-2">No active insights</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Generate new insights to get personalized recommendations.
              </p>
              <Button onClick={handleGenerateInsights} disabled={isGenerating}>
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 mr-2" />
                )}
                Generate Insights
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dismissed Insights */}
      {dismissedInsights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-muted-foreground">Dismissed Insights</CardTitle>
            <CardDescription>{dismissedInsights.length} previously dismissed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dismissedInsights.slice(0, 5).map((insight) => (
                <div key={insight.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 opacity-60">
                  {getInsightIcon(insight.type)}
                  <span className="text-sm">{insight.title}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

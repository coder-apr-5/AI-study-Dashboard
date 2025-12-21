"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Target,
  Clock,
  Flame,
  BookOpen,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  Sparkles,
  CheckCircle2,
} from "lucide-react"
import type { Profile, Subject, Chapter, Task, AIInsight, DailyProgress, StudySession } from "@/lib/types"
import { SubjectProgressChart } from "@/components/dashboard/charts/subject-progress-chart"
import { WeeklyTrendChart } from "@/components/dashboard/charts/weekly-trend-chart"
import { TimeDistributionChart } from "@/components/dashboard/charts/time-distribution-chart"

interface DashboardContentProps {
  profile: Profile
  subjects: Subject[]
  chapters: Chapter[]
  tasks: Task[]
  insights: AIInsight[]
  dailyProgress: DailyProgress[]
  studySessions: StudySession[]
}

export function DashboardContent({
  profile,
  subjects,
  chapters,
  tasks,
  insights,
  dailyProgress,
}: DashboardContentProps) {
  const stats = useMemo(() => {
    const totalChapters = chapters.length
    const completedChapters = chapters.filter((c) => c.status === "completed").length
    const completionRate = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0

    const today = new Date().toISOString().split("T")[0]
    const todaysTasks = tasks.filter((t) => t.scheduled_date === today)
    const completedTodayTasks = todaysTasks.filter((t) => t.status === "completed").length

    const daysUntilExam = profile.target_date
      ? Math.max(0, Math.ceil((new Date(profile.target_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
      : 0

    return {
      totalChapters,
      completedChapters,
      completionRate,
      todaysTasks: todaysTasks.length,
      completedTodayTasks,
      daysUntilExam,
      currentStreak: profile.current_streak,
      totalStudyHours: Math.round(profile.total_study_hours),
    }
  }, [chapters, tasks, profile])

  const subjectData = useMemo(() => {
    return subjects.map((subject) => {
      const subjectChapters = chapters.filter((c) => c.subject_id === subject.id)
      const completed = subjectChapters.filter((c) => c.status === "completed").length
      return {
        name: subject.name,
        total: subjectChapters.length,
        completed,
        color: subject.color,
        percentage: subjectChapters.length > 0 ? Math.round((completed / subjectChapters.length) * 100) : 0,
      }
    })
  }, [subjects, chapters])

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertCircle className="h-4 w-4 text-amber-500" />
      case "suggestion":
        return <Lightbulb className="h-4 w-4 text-blue-500" />
      case "motivation":
        return <Sparkles className="h-4 w-4 text-purple-500" />
      default:
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-bold">
          Welcome back, {profile.full_name?.split(" ")[0] || "Student"}
        </h1>
        <p className="text-muted-foreground">
          {stats.daysUntilExam} days until your {profile.exam_type} exam. Keep going!
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Target className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.completionRate}%</p>
                <p className="text-xs text-muted-foreground">Syllabus Complete</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Clock className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalStudyHours}h</p>
                <p className="text-xs text-muted-foreground">Total Study Time</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <Flame className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.currentStreak}</p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <BookOpen className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {stats.completedChapters}/{stats.totalChapters}
                </p>
                <p className="text-xs text-muted-foreground">Chapters Done</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Weekly Progress
            </CardTitle>
            <CardDescription>Your study hours over the past 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <WeeklyTrendChart dailyProgress={dailyProgress} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Time Distribution</CardTitle>
            <CardDescription>Hours by subject</CardDescription>
          </CardHeader>
          <CardContent>
            <TimeDistributionChart subjects={subjectData} />
          </CardContent>
        </Card>
      </div>

      {/* Subject Progress & AI Insights */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Subject Progress</CardTitle>
            <CardDescription>Completion by subject</CardDescription>
          </CardHeader>
          <CardContent>
            <SubjectProgressChart subjects={subjectData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              AI Insights
            </CardTitle>
            <CardDescription>Personalized recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {insights.length > 0 ? (
                insights.slice(0, 4).map((insight) => (
                  <div key={insight.id} className="flex gap-3 p-3 rounded-lg bg-muted/50">
                    {getInsightIcon(insight.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm">{insight.title}</p>
                        <Badge variant="secondary" className="text-xs">
                          {insight.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{insight.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Complete some tasks to get personalized insights!
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Tasks Quick View */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Today&apos;s Progress</CardTitle>
              <CardDescription>
                {stats.completedTodayTasks} of {stats.todaysTasks} tasks completed
              </CardDescription>
            </div>
            <Badge
              variant={
                stats.completedTodayTasks === stats.todaysTasks && stats.todaysTasks > 0 ? "default" : "secondary"
              }
            >
              {stats.todaysTasks > 0 ? Math.round((stats.completedTodayTasks / stats.todaysTasks) * 100) : 0}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Progress
            value={stats.todaysTasks > 0 ? (stats.completedTodayTasks / stats.todaysTasks) * 100 : 0}
            className="h-3"
          />
        </CardContent>
      </Card>
    </div>
  )
}

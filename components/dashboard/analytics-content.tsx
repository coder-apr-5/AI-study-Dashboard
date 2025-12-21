"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BarChart3, TrendingUp, Clock, Target, Calendar, BookOpen, Activity, Zap } from "lucide-react"
import type { Profile, Subject, Chapter, DailyProgress, StudySession, Task } from "@/lib/types"
import { DailyStudyChart } from "@/components/dashboard/charts/daily-study-chart"
import { ProductivityChart } from "@/components/dashboard/charts/productivity-chart"
import { DifficultyChart } from "@/components/dashboard/charts/difficulty-chart"
import { CompletionTrendChart } from "@/components/dashboard/charts/completion-trend-chart"
import { SubjectComparisonChart } from "@/components/dashboard/charts/subject-comparison-chart"
import { HeatmapChart } from "@/components/dashboard/charts/heatmap-chart"

interface AnalyticsContentProps {
  profile: Profile
  subjects: Subject[]
  chapters: Chapter[]
  dailyProgress: DailyProgress[]
  studySessions: StudySession[]
  tasks: Task[]
}

export function AnalyticsContent({
  profile,
  subjects,
  chapters,
  dailyProgress,
  studySessions,
  tasks,
}: AnalyticsContentProps) {
  const stats = useMemo(() => {
    const totalChapters = chapters.length
    const completedChapters = chapters.filter((c) => c.status === "completed").length
    const inProgressChapters = chapters.filter((c) => c.status === "in_progress").length

    const totalTasks = tasks.length
    const completedTasks = tasks.filter((t) => t.status === "completed").length

    const totalStudyMinutes = dailyProgress.reduce((acc, p) => acc + p.study_minutes, 0)
    const avgDailyMinutes = dailyProgress.length > 0 ? Math.round(totalStudyMinutes / dailyProgress.length) : 0

    const avgProductivity =
      dailyProgress.length > 0
        ? dailyProgress.reduce((acc, p) => acc + p.productivity_score, 0) / dailyProgress.length
        : 0

    const daysUntilExam = profile.target_date
      ? Math.max(0, Math.ceil((new Date(profile.target_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
      : 0

    const chaptersPerDay = daysUntilExam > 0 ? ((totalChapters - completedChapters) / daysUntilExam).toFixed(1) : 0

    return {
      totalChapters,
      completedChapters,
      inProgressChapters,
      completionRate: totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0,
      totalTasks,
      completedTasks,
      taskCompletionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      totalStudyHours: Math.round(totalStudyMinutes / 60),
      avgDailyHours: (avgDailyMinutes / 60).toFixed(1),
      avgProductivity: avgProductivity.toFixed(1),
      daysUntilExam,
      chaptersPerDay,
      totalSessions: studySessions.length,
    }
  }, [chapters, tasks, dailyProgress, studySessions, profile])

  const subjectStats = useMemo(() => {
    return subjects.map((subject) => {
      const subjectChapters = chapters.filter((c) => c.subject_id === subject.id)
      const completed = subjectChapters.filter((c) => c.status === "completed").length
      const totalHours = subjectChapters.reduce((acc, c) => acc + (c.actual_hours || 0), 0)
      const easyCount = subjectChapters.filter((c) => c.difficulty === "easy").length
      const mediumCount = subjectChapters.filter((c) => c.difficulty === "medium").length
      const hardCount = subjectChapters.filter((c) => c.difficulty === "hard").length

      return {
        id: subject.id,
        name: subject.name,
        color: subject.color,
        total: subjectChapters.length,
        completed,
        percentage: subjectChapters.length > 0 ? Math.round((completed / subjectChapters.length) * 100) : 0,
        totalHours: Math.round(totalHours * 10) / 10,
        easyCount,
        mediumCount,
        hardCount,
      }
    })
  }, [subjects, chapters])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <BarChart3 className="h-7 w-7" />
          Analytics
        </h1>
        <p className="text-muted-foreground">Detailed insights into your study patterns and progress</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-500" />
                <span className="text-sm text-muted-foreground">Completion</span>
              </div>
              <p className="text-2xl font-bold">{stats.completionRate}%</p>
              <Progress value={stats.completionRate} className="h-1.5 mt-1" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-green-500" />
                <span className="text-sm text-muted-foreground">Total Hours</span>
              </div>
              <p className="text-2xl font-bold">{stats.totalStudyHours}h</p>
              <p className="text-xs text-muted-foreground">Avg {stats.avgDailyHours}h/day</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-purple-500" />
                <span className="text-sm text-muted-foreground">Productivity</span>
              </div>
              <p className="text-2xl font-bold">{stats.avgProductivity}</p>
              <p className="text-xs text-muted-foreground">Out of 10</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-orange-500" />
                <span className="text-sm text-muted-foreground">Days Left</span>
              </div>
              <p className="text-2xl font-bold">{stats.daysUntilExam}</p>
              <p className="text-xs text-muted-foreground">{stats.chaptersPerDay} chapters/day needed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Different Analytics Views */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="subjects">Subjects</TabsTrigger>
          <TabsTrigger value="productivity">Productivity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Daily Study Hours
                </CardTitle>
                <CardDescription>Your study time over the past 14 days</CardDescription>
              </CardHeader>
              <CardContent>
                <DailyStudyChart dailyProgress={dailyProgress} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Completion Trend
                </CardTitle>
                <CardDescription>Chapters completed over time</CardDescription>
              </CardHeader>
              <CardContent>
                <CompletionTrendChart dailyProgress={dailyProgress} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Study Activity Heatmap
              </CardTitle>
              <CardDescription>Your study activity pattern over the past 4 weeks</CardDescription>
            </CardHeader>
            <CardContent>
              <HeatmapChart dailyProgress={dailyProgress} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subjects" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Subject Comparison
                </CardTitle>
                <CardDescription>Progress across all subjects</CardDescription>
              </CardHeader>
              <CardContent>
                <SubjectComparisonChart subjects={subjectStats} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Difficulty Distribution
                </CardTitle>
                <CardDescription>Chapters by difficulty level</CardDescription>
              </CardHeader>
              <CardContent>
                <DifficultyChart subjects={subjectStats} />
              </CardContent>
            </Card>
          </div>

          {/* Subject Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Subject Details</CardTitle>
              <CardDescription>Detailed breakdown by subject</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {subjectStats.map((subject) => (
                  <div key={subject.id} className="flex items-center gap-4 p-4 rounded-lg border">
                    <div className="w-3 h-12 rounded-full" style={{ backgroundColor: subject.color }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{subject.name}</h4>
                        <Badge variant="secondary">{subject.percentage}%</Badge>
                      </div>
                      <Progress value={subject.percentage} className="h-2 mb-2" />
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>
                          {subject.completed}/{subject.total} chapters
                        </span>
                        <span>{subject.totalHours}h studied</span>
                        <span className="text-green-500">{subject.easyCount} easy</span>
                        <span className="text-amber-500">{subject.mediumCount} medium</span>
                        <span className="text-red-500">{subject.hardCount} hard</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="productivity" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Productivity Score
                </CardTitle>
                <CardDescription>Your productivity trend over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ProductivityChart dailyProgress={dailyProgress} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Session Statistics</CardTitle>
                <CardDescription>Study session insights</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <p className="text-3xl font-bold">{stats.totalSessions}</p>
                      <p className="text-sm text-muted-foreground">Total Sessions</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <p className="text-3xl font-bold">{stats.completedTasks}</p>
                      <p className="text-sm text-muted-foreground">Tasks Completed</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Task Completion Rate</span>
                      <span className="font-medium">{stats.taskCompletionRate}%</span>
                    </div>
                    <Progress value={stats.taskCompletionRate} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Chapters In Progress</span>
                      <span className="font-medium">{stats.inProgressChapters}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Current Streak</span>
                      <span className="font-medium">{profile.current_streak} days</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Longest Streak</span>
                      <span className="font-medium">{profile.longest_streak} days</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

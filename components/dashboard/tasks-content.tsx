"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Calendar,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  Loader2,
  ListTodo,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react"
import type { Task, Subject, Chapter, TaskPriority } from "@/lib/types"

interface TasksContentProps {
  userId: string
  tasks: Task[]
  subjects: Subject[]
  chapters: Chapter[]
}

export function TasksContent({ userId, tasks: initialTasks, subjects, chapters }: TasksContentProps) {
  const router = useRouter()
  const [tasks, setTasks] = useState(initialTasks)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [isAddingTask, setIsAddingTask] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    subject_id: "",
    chapter_id: "",
    estimated_minutes: 30,
    priority: "medium" as TaskPriority,
    scheduled_time: "",
  })

  const dateNavigation = useMemo(() => {
    const date = new Date(selectedDate)
    const prev = new Date(date)
    prev.setDate(prev.getDate() - 1)
    const next = new Date(date)
    next.setDate(next.getDate() + 1)

    return {
      current: date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
      prev: prev.toISOString().split("T")[0],
      next: next.toISOString().split("T")[0],
      isToday: selectedDate === new Date().toISOString().split("T")[0],
    }
  }, [selectedDate])

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => t.scheduled_date === selectedDate)
      .sort((a, b) => {
        if (a.scheduled_time && b.scheduled_time) {
          return a.scheduled_time.localeCompare(b.scheduled_time)
        }
        return 0
      })
  }, [tasks, selectedDate])

  const completedCount = filteredTasks.filter((t) => t.status === "completed").length
  const totalCount = filteredTasks.length

  const handleToggleTask = async (taskId: string, completed: boolean) => {
    const supabase = createClient()
    const newStatus = completed ? "completed" : "pending"

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: newStatus, completed_at: completed ? new Date().toISOString() : null } : t,
      ),
    )

    await supabase
      .from("tasks")
      .update({
        status: newStatus,
        completed_at: completed ? new Date().toISOString() : null,
      })
      .eq("id", taskId)

    router.refresh()
  }

  const handleAddTask = async () => {
    if (!newTask.title.trim()) return

    setIsAddingTask(true)
    const supabase = createClient()

    const { data, error } = await supabase
      .from("tasks")
      .insert({
        user_id: userId,
        title: newTask.title,
        description: newTask.description || null,
        subject_id: newTask.subject_id || null,
        chapter_id: newTask.chapter_id || null,
        scheduled_date: selectedDate,
        scheduled_time: newTask.scheduled_time || null,
        estimated_minutes: newTask.estimated_minutes,
        priority: newTask.priority,
      })
      .select()
      .single()

    if (!error && data) {
      setTasks((prev) => [...prev, data])
      setNewTask({
        title: "",
        description: "",
        subject_id: "",
        chapter_id: "",
        estimated_minutes: 30,
        priority: "medium",
        scheduled_time: "",
      })
    }

    setIsAddingTask(false)
    router.refresh()
  }

  const handleDeleteTask = async (taskId: string) => {
    const supabase = createClient()
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    await supabase.from("tasks").delete().eq("id", taskId)
    router.refresh()
  }

  const handleGenerateAITasks = async () => {
    setIsGenerating(true)

    try {
      const response = await fetch("/api/ai/generate-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, date: selectedDate }),
      })

      if (response.ok) {
        const { tasks: newTasks } = await response.json()
        setTasks((prev) => [...prev, ...newTasks])
        router.refresh()
      }
    } catch (error) {
      console.error("Failed to generate tasks:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-500 bg-red-500/10"
      case "medium":
        return "text-amber-500 bg-amber-500/10"
      case "low":
        return "text-green-500 bg-green-500/10"
      default:
        return "text-muted-foreground bg-muted"
    }
  }

  const subjectChapters = newTask.subject_id ? chapters.filter((c) => c.subject_id === newTask.subject_id) : []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <ListTodo className="h-7 w-7" />
            Tasks
          </h1>
          <p className="text-muted-foreground">Manage your daily study tasks</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGenerateAITasks} disabled={isGenerating}>
            {isGenerating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
            AI Generate
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Task</DialogTitle>
                <DialogDescription>Create a new study task for {dateNavigation.current}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Task Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Study Thermodynamics"
                    value={newTask.title}
                    onChange={(e) => setNewTask((prev) => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Subject</Label>
                    <Select
                      value={newTask.subject_id}
                      onValueChange={(v) => setNewTask((prev) => ({ ...prev, subject_id: v, chapter_id: "" }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Chapter</Label>
                    <Select
                      value={newTask.chapter_id}
                      onValueChange={(v) => setNewTask((prev) => ({ ...prev, chapter_id: v }))}
                      disabled={!newTask.subject_id}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select chapter" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjectChapters.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select
                      value={newTask.priority}
                      onValueChange={(v) => setNewTask((prev) => ({ ...prev, priority: v as TaskPriority }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      value={newTask.scheduled_time}
                      onChange={(e) => setNewTask((prev) => ({ ...prev, scheduled_time: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min={5}
                    max={480}
                    value={newTask.estimated_minutes}
                    onChange={(e) =>
                      setNewTask((prev) => ({ ...prev, estimated_minutes: Number.parseInt(e.target.value) || 30 }))
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddTask} disabled={isAddingTask || !newTask.title.trim()}>
                  {isAddingTask ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  Add Task
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Date Navigation */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={() => setSelectedDate(dateNavigation.prev)}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{dateNavigation.current}</span>
                {dateNavigation.isToday && (
                  <Badge variant="secondary" className="text-xs">
                    Today
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {completedCount} of {totalCount} tasks completed
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setSelectedDate(dateNavigation.next)}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => {
            const subject = subjects.find((s) => s.id === task.subject_id)
            const isCompleted = task.status === "completed"

            return (
              <Card key={task.id} className={`transition-all ${isCompleted ? "opacity-60" : ""}`}>
                <CardContent className="py-4">
                  <div className="flex items-start gap-4">
                    <Checkbox
                      checked={isCompleted}
                      onCheckedChange={(checked) => handleToggleTask(task.id, checked as boolean)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className={`font-medium ${isCompleted ? "line-through text-muted-foreground" : ""}`}>
                            {task.title}
                          </h3>
                          {task.description && <p className="text-sm text-muted-foreground mt-1">{task.description}</p>}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteTask(task.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {subject && (
                          <Badge variant="outline" style={{ borderColor: subject.color, color: subject.color }}>
                            {subject.name}
                          </Badge>
                        )}
                        <Badge className={getPriorityColor(task.priority)} variant="secondary">
                          {task.priority}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {task.estimated_minutes} min
                        </div>
                        {task.scheduled_time && (
                          <span className="text-xs text-muted-foreground">at {task.scheduled_time}</span>
                        )}
                        {task.is_ai_generated && (
                          <Badge variant="secondary" className="text-xs gap-1">
                            <Sparkles className="h-3 w-3" />
                            AI
                          </Badge>
                        )}
                      </div>
                    </div>
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground shrink-0" />
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <ListTodo className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-medium mb-2">No tasks for this day</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add tasks manually or let AI generate a study plan for you.
              </p>
              <Button onClick={handleGenerateAITasks} disabled={isGenerating}>
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 mr-2" />
                )}
                Generate AI Tasks
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

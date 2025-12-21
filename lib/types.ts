export type ExamType = "JEE" | "NEET" | "UPSC" | "GATE" | "Semester" | "Custom"

export type Difficulty = "easy" | "medium" | "hard"

export type ChapterStatus = "not_started" | "in_progress" | "completed" | "revision_needed"

export type TaskStatus = "pending" | "in_progress" | "completed" | "skipped"

export type TaskPriority = "low" | "medium" | "high"

export type InsightType = "warning" | "suggestion" | "motivation" | "tip"

export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  exam_type: ExamType | null
  target_date: string | null
  hours_per_day: number
  current_streak: number
  longest_streak: number
  total_study_hours: number
  created_at: string
  updated_at: string
}

export interface Subject {
  id: string
  user_id: string
  name: string
  color: string
  total_chapters: number
  completed_chapters: number
  priority: number
  created_at: string
}

export interface Chapter {
  id: string
  user_id: string
  subject_id: string
  name: string
  difficulty: Difficulty
  estimated_hours: number
  actual_hours: number
  status: ChapterStatus
  notes: string | null
  completed_at: string | null
  created_at: string
}

export interface StudySession {
  id: string
  user_id: string
  subject_id: string | null
  chapter_id: string | null
  started_at: string
  ended_at: string | null
  duration_minutes: number
  productivity_score: number
  notes: string | null
  created_at: string
}

export interface Task {
  id: string
  user_id: string
  subject_id: string | null
  chapter_id: string | null
  title: string
  description: string | null
  scheduled_date: string
  scheduled_time: string | null
  estimated_minutes: number
  actual_minutes: number
  status: TaskStatus
  priority: TaskPriority
  is_ai_generated: boolean
  completed_at: string | null
  created_at: string
}

export interface AIInsight {
  id: string
  user_id: string
  type: InsightType
  title: string
  message: string
  is_read: boolean
  is_dismissed: boolean
  related_subject_id: string | null
  created_at: string
}

export interface DailyProgress {
  id: string
  user_id: string
  date: string
  study_minutes: number
  tasks_completed: number
  tasks_total: number
  productivity_score: number
  chapters_completed: number
  created_at: string
}

export interface OnboardingData {
  fullName: string
  examType: ExamType
  targetDate: string
  hoursPerDay: number
  subjects: {
    name: string
    chapters: string[]
  }[]
}

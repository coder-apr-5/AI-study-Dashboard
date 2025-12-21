import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { generateText } from "ai"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { date } = await request.json()

    // Get user data for context
    const [{ data: profile }, { data: subjects }, { data: chapters }, { data: existingTasks }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("subjects").select("*").eq("user_id", user.id),
      supabase.from("chapters").select("*").eq("user_id", user.id),
      supabase.from("tasks").select("*").eq("user_id", user.id).eq("scheduled_date", date),
    ])

    if (!profile || !subjects?.length) {
      return NextResponse.json({ error: "No profile or subjects found" }, { status: 400 })
    }

    // Find incomplete chapters
    const incompleteChapters = chapters?.filter((c) => c.status !== "completed") || []
    const subjectMap = new Map(subjects.map((s) => [s.id, s]))

    // Build context for AI
    const context = {
      examType: profile.exam_type,
      hoursPerDay: profile.hours_per_day,
      targetDate: profile.target_date,
      subjects: subjects.map((s) => ({
        name: s.name,
        incompleteChapters: incompleteChapters
          .filter((c) => c.subject_id === s.id)
          .map((c) => ({ name: c.name, difficulty: c.difficulty })),
      })),
      existingTasksCount: existingTasks?.length || 0,
    }

    // Generate tasks using AI
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: `You are a study planning assistant. Generate 3-5 study tasks for a student preparing for ${context.examType}.

Available study time: ${context.hoursPerDay} hours per day
Target exam date: ${context.targetDate}
Existing tasks today: ${context.existingTasksCount}

Subjects and incomplete chapters:
${context.subjects.map((s) => `- ${s.name}: ${s.incompleteChapters.map((c) => `${c.name} (${c.difficulty})`).join(", ") || "No chapters"}`).join("\n")}

Generate practical study tasks in this JSON format:
[
  {
    "title": "Task title",
    "subject": "Subject name",
    "chapter": "Chapter name or null",
    "estimated_minutes": 30-90,
    "priority": "low|medium|high",
    "scheduled_time": "HH:MM or null"
  }
]

Focus on:
1. Chapters that haven't been completed
2. Mix of different subjects
3. Reasonable time estimates
4. Include revision tasks if applicable

Return ONLY the JSON array, no other text.`,
    })

    // Parse AI response
    let generatedTasks
    try {
      generatedTasks = JSON.parse(text.trim())
    } catch {
      // Fallback tasks if AI fails
      generatedTasks = incompleteChapters.slice(0, 3).map((chapter) => {
        const subject = subjectMap.get(chapter.subject_id)
        return {
          title: `Study ${chapter.name}`,
          subject: subject?.name || "General",
          chapter: chapter.name,
          estimated_minutes: chapter.difficulty === "hard" ? 60 : chapter.difficulty === "medium" ? 45 : 30,
          priority: chapter.difficulty === "hard" ? "high" : "medium",
          scheduled_time: null,
        }
      })
    }

    // Insert tasks into database
    const tasksToInsert = generatedTasks.map(
      (task: {
        title: string
        subject: string
        chapter: string | null
        estimated_minutes: number
        priority: string
        scheduled_time: string | null
      }) => {
        const subject = subjects.find((s) => s.name.toLowerCase() === task.subject?.toLowerCase())
        const chapter = task.chapter
          ? chapters?.find((c) => c.name.toLowerCase() === task.chapter?.toLowerCase() && c.subject_id === subject?.id)
          : null

        return {
          user_id: user.id,
          title: task.title,
          subject_id: subject?.id || null,
          chapter_id: chapter?.id || null,
          scheduled_date: date,
          scheduled_time: task.scheduled_time || null,
          estimated_minutes: task.estimated_minutes || 30,
          priority: task.priority || "medium",
          is_ai_generated: true,
        }
      },
    )

    const { data: insertedTasks, error: insertError } = await supabase.from("tasks").insert(tasksToInsert).select()

    if (insertError) {
      console.error("Task insert error:", insertError)
      return NextResponse.json({ error: "Failed to save tasks" }, { status: 500 })
    }

    return NextResponse.json({ tasks: insertedTasks })
  } catch (error) {
    console.error("Generate tasks error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

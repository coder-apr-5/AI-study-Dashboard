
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

    const { stats, subjects, chapters } = await request.json()

    // Get profile for additional context
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 400 })
    }

    const daysUntilExam = profile.target_date
      ? Math.max(0, Math.ceil((new Date(profile.target_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))
      : 0

    // Calculate subject progress
    const subjectProgress = subjects.map((s: { id: string; name: string }) => {
      const subjectChapters = chapters.filter((c: { subject_id: string }) => c.subject_id === s.id)
      const completed = subjectChapters.filter((c: { status: string }) => c.status === "completed").length
      return {
        name: s.name,
        total: subjectChapters.length,
        completed,
        percentage: subjectChapters.length > 0 ? Math.round((completed / subjectChapters.length) * 100) : 0,
      }
    })

    const context = {
      examType: profile.exam_type,
      daysUntilExam,
      hoursPerDay: profile.hours_per_day,
      currentStreak: stats.currentStreak,
      completionRate: stats.totalChapters > 0 ? Math.round((stats.completedChapters / stats.totalChapters) * 100) : 0,
      avgStudyMinutes: stats.avgStudyMinutes,
      subjectProgress,
    }

    // Generate insights using AI
    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: `You are an AI study coach. Generate 2-3 personalized insights for a student.

Student Context:
- Preparing for: ${context.examType}
- Days until exam: ${context.daysUntilExam}
- Daily study goal: ${context.hoursPerDay} hours
- Current streak: ${context.currentStreak} days
- Overall completion: ${context.completionRate}%
- Average daily study: ${Math.round((context.avgStudyMinutes / 60) * 10) / 10} hours

Subject Progress:
${context.subjectProgress.map((s: { name: string; completed: number; total: number; percentage: number }) => `- ${s.name}: ${s.completed}/${s.total} chapters (${s.percentage}%)`).join("\n")}

Generate insights in this JSON format:
[
  {
    "type": "warning|suggestion|motivation|tip",
    "title": "Short title (5-8 words)",
    "message": "Detailed message (1-2 sentences)"
  }
]

Guidelines:
- warning: If student is falling behind or has low streak
- suggestion: Specific actionable advice based on progress
- motivation: Encouragement based on achievements
- tip: General study tips relevant to their exam

Return ONLY the JSON array, no other text.`,
    })

    // Parse AI response
    let generatedInsights
    try {
      generatedInsights = JSON.parse(text.trim())
    } catch {
      // Fallback insights
      generatedInsights = [
        {
          type: "tip",
          title: "Stay Consistent",
          message: `With ${context.daysUntilExam} days left, maintaining your ${context.hoursPerDay} hour daily goal will help you cover all material.`,
        },
        {
          type: context.currentStreak > 3 ? "motivation" : "suggestion",
          title: context.currentStreak > 3 ? "Great Streak!" : "Build Your Streak",
          message:
            context.currentStreak > 3
              ? `Amazing! You've maintained a ${context.currentStreak} day streak. Keep it up!`
              : "Try to study a little each day to build momentum and retention.",
        },
      ]
    }

    // Insert insights into database
    const insightsToInsert = generatedInsights.map(
      (insight: {
        type: string
        title: string
        message: string
      }) => ({
        user_id: user.id,
        type: insight.type,
        title: insight.title,
        message: insight.message,
      }),
    )

    const { data: insertedInsights, error: insertError } = await supabase
      .from("ai_insights")
      .insert(insightsToInsert)
      .select()

    if (insertError) {
      console.error("Insight insert error:", insertError)
      return NextResponse.json({ error: "Failed to save insights" }, { status: 500 })
    }

    return NextResponse.json({ insights: insertedInsights })
  } catch (error) {
    console.error("Generate insights error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import type { OnboardingData } from "@/lib/types"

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

    const body: OnboardingData & { userId: string } = await request.json()
    const { fullName, examType, targetDate, hoursPerDay, subjects } = body

    // Update profile
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        exam_type: examType,
        target_date: targetDate,
        hours_per_day: hoursPerDay,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)

    if (profileError) {
      console.error("Profile update error:", profileError)
      return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
    }

    // Create subjects and chapters
    const subjectColors = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"]

    for (let i = 0; i < subjects.length; i++) {
      const subject = subjects[i]
      if (!subject.name.trim()) continue

      const { data: subjectData, error: subjectError } = await supabase
        .from("subjects")
        .insert({
          user_id: user.id,
          name: subject.name,
          color: subjectColors[i % subjectColors.length],
          total_chapters: subject.chapters.filter((c) => c.trim()).length,
          priority: i + 1,
        })
        .select()
        .single()

      if (subjectError) {
        console.error("Subject insert error:", subjectError)
        continue
      }

      // Create chapters for this subject
      const chaptersToInsert = subject.chapters
        .filter((c) => c.trim())
        .map((chapterName, index) => ({
          user_id: user.id,
          subject_id: subjectData.id,
          name: chapterName,
          difficulty:
            index < subject.chapters.length / 3
              ? "easy"
              : index < (2 * subject.chapters.length) / 3
                ? "medium"
                : "hard",
          estimated_hours: 2 + Math.random() * 2,
        }))

      if (chaptersToInsert.length > 0) {
        const { error: chaptersError } = await supabase.from("chapters").insert(chaptersToInsert)
        if (chaptersError) {
          console.error("Chapters insert error:", chaptersError)
        }
      }
    }

    // Generate initial AI insights
    await generateInitialInsights(supabase, user.id, examType, targetDate, hoursPerDay)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Onboarding error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function generateInitialInsights(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  examType: string,
  targetDate: string,
  hoursPerDay: number,
) {
  const daysUntilExam = Math.ceil((new Date(targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

  const insights = [
    {
      user_id: userId,
      type: "tip" as const,
      title: "Welcome to StudyAI!",
      message: `Your ${examType} preparation journey begins now. With ${daysUntilExam} days until your exam and ${hoursPerDay} hours daily, you have approximately ${daysUntilExam * hoursPerDay} total study hours ahead.`,
    },
    {
      user_id: userId,
      type: "suggestion" as const,
      title: "Start with the basics",
      message:
        "Begin with easier topics to build momentum. Mark chapters as complete as you progress to see your analytics update in real-time.",
    },
    {
      user_id: userId,
      type: "motivation" as const,
      title: "You've got this!",
      message:
        "Consistency is key. Even 30 minutes of focused study daily compounds into significant progress over time.",
    },
  ]

  await supabase.from("ai_insights").insert(insights)
}

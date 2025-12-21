import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { AIInsightsContent } from "@/components/dashboard/ai-insights-content"

export default async function AIInsightsPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile?.exam_type) {
    redirect("/onboarding")
  }

  const [{ data: insights }, { data: subjects }, { data: chapters }, { data: tasks }, { data: dailyProgress }] =
    await Promise.all([
      supabase.from("ai_insights").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("subjects").select("*").eq("user_id", user.id),
      supabase.from("chapters").select("*").eq("user_id", user.id),
      supabase.from("tasks").select("*").eq("user_id", user.id),
      supabase.from("daily_progress").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(7),
    ])

  return (
    <DashboardShell profile={profile} userId={user.id}>
      <AIInsightsContent
        userId={user.id}
        profile={profile}
        insights={insights || []}
        subjects={subjects || []}
        chapters={chapters || []}
        tasks={tasks || []}
        dailyProgress={dailyProgress || []}
      />
    </DashboardShell>
  )
}

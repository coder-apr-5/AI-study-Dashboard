import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { DashboardContent } from "@/components/dashboard/dashboard-content"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Check if onboarding is complete
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile?.exam_type) {
    redirect("/onboarding")
  }

  // Fetch user data
  const [
    { data: subjects },
    { data: chapters },
    { data: tasks },
    { data: insights },
    { data: dailyProgress },
    { data: studySessions },
  ] = await Promise.all([
    supabase.from("subjects").select("*").eq("user_id", user.id).order("priority"),
    supabase.from("chapters").select("*").eq("user_id", user.id),
    supabase.from("tasks").select("*").eq("user_id", user.id).order("scheduled_date"),
    supabase
      .from("ai_insights")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_dismissed", false)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("daily_progress").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(30),
    supabase
      .from("study_sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(50),
  ])

  return (
    <DashboardShell profile={profile} userId={user.id}>
      <DashboardContent
        profile={profile}
        subjects={subjects || []}
        chapters={chapters || []}
        tasks={tasks || []}
        insights={insights || []}
        dailyProgress={dailyProgress || []}
        studySessions={studySessions || []}
      />
    </DashboardShell>
  )
}

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { TasksContent } from "@/components/dashboard/tasks-content"

export default async function TasksPage() {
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

  const [{ data: tasks }, { data: subjects }, { data: chapters }] = await Promise.all([
    supabase.from("tasks").select("*").eq("user_id", user.id).order("scheduled_date").order("scheduled_time"),
    supabase.from("subjects").select("*").eq("user_id", user.id).order("priority"),
    supabase.from("chapters").select("*").eq("user_id", user.id),
  ])

  return (
    <DashboardShell profile={profile} userId={user.id}>
      <TasksContent userId={user.id} tasks={tasks || []} subjects={subjects || []} chapters={chapters || []} />
    </DashboardShell>
  )
}

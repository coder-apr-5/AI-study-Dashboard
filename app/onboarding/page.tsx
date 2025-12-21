import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard"

export default async function OnboardingPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Check if user has already completed onboarding
  const { data: profile } = await supabase.from("profiles").select("exam_type").eq("id", user.id).single()

  if (profile?.exam_type) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-svh bg-muted/30">
      <OnboardingWizard userId={user.id} userEmail={user.email || ""} />
    </div>
  )
}

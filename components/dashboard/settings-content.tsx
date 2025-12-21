"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings, User, Target, Clock, Loader2, CheckCircle } from "lucide-react"
import type { Profile, ExamType } from "@/lib/types"

interface SettingsContentProps {
  profile: Profile
  userEmail: string
}

const EXAM_TYPES: ExamType[] = ["JEE", "NEET", "UPSC", "GATE", "Semester", "Custom"]

export function SettingsContent({ profile, userEmail }: SettingsContentProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [formData, setFormData] = useState({
    full_name: profile.full_name || "",
    exam_type: profile.exam_type || "Custom",
    target_date: profile.target_date || "",
    hours_per_day: profile.hours_per_day || 4,
  })

  const handleSave = async () => {
    setIsLoading(true)
    setIsSaved(false)
    const supabase = createClient()

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: formData.full_name,
        exam_type: formData.exam_type,
        target_date: formData.target_date,
        hours_per_day: formData.hours_per_day,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id)

    if (!error) {
      setIsSaved(true)
      setTimeout(() => setIsSaved(false), 3000)
      router.refresh()
    }

    setIsLoading(false)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Settings className="h-7 w-7" />
          Settings
        </h1>
        <p className="text-muted-foreground">Manage your account and study preferences</p>
      </div>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile
          </CardTitle>
          <CardDescription>Your personal information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={userEmail} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">Email cannot be changed</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={formData.full_name}
              onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Study Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5" />
            Study Goals
          </CardTitle>
          <CardDescription>Your exam and study preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Exam Type</Label>
            <Select
              value={formData.exam_type}
              onValueChange={(v) => setFormData((prev) => ({ ...prev, exam_type: v as ExamType }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EXAM_TYPES.map((exam) => (
                  <SelectItem key={exam} value={exam}>
                    {exam}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="targetDate">Target Exam Date</Label>
            <Input
              id="targetDate"
              type="date"
              value={formData.target_date}
              onChange={(e) => setFormData((prev) => ({ ...prev, target_date: e.target.value }))}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hoursPerDay" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Daily Study Hours
            </Label>
            <Input
              id="hoursPerDay"
              type="number"
              min={1}
              max={16}
              value={formData.hours_per_day}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, hours_per_day: Number.parseInt(e.target.value) || 4 }))
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex items-center gap-4">
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : isSaved ? (
            <CheckCircle className="h-4 w-4 mr-2" />
          ) : null}
          {isSaved ? "Saved!" : "Save Changes"}
        </Button>
        {isSaved && <span className="text-sm text-green-500">Settings updated successfully</span>}
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  X,
  GraduationCap,
  Clock,
  Target,
  Sparkles,
} from "lucide-react"
import type { ExamType, OnboardingData } from "@/lib/types"

const EXAM_TYPES: { value: ExamType; label: string; description: string }[] = [
  { value: "JEE", label: "JEE", description: "Joint Entrance Examination" },
  { value: "NEET", label: "NEET", description: "Medical Entrance" },
  { value: "UPSC", label: "UPSC", description: "Civil Services" },
  { value: "GATE", label: "GATE", description: "Graduate Aptitude Test" },
  { value: "Semester", label: "Semester", description: "College Exams" },
  { value: "Custom", label: "Custom", description: "Any other exam" },
]

const DEFAULT_SUBJECTS: Record<ExamType, string[]> = {
  JEE: ["Physics", "Chemistry", "Mathematics"],
  NEET: ["Physics", "Chemistry", "Biology"],
  UPSC: ["General Studies", "CSAT", "Optional Subject"],
  GATE: ["Core Subject", "General Aptitude", "Engineering Mathematics"],
  Semester: ["Subject 1", "Subject 2", "Subject 3"],
  Custom: [],
}

interface OnboardingWizardProps {
  userId: string
  userEmail: string
}

export function OnboardingWizard({ userId, userEmail }: OnboardingWizardProps) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState<OnboardingData>({
    fullName: "",
    examType: "JEE",
    targetDate: "",
    hoursPerDay: 4,
    subjects: [],
  })

  const totalSteps = 4
  const progress = (step / totalSteps) * 100

  const handleExamSelect = (examType: ExamType) => {
    const defaultSubjects = DEFAULT_SUBJECTS[examType].map((name) => ({
      name,
      chapters: [],
    }))
    setFormData((prev) => ({
      ...prev,
      examType,
      subjects: defaultSubjects,
    }))
  }

  const addSubject = () => {
    setFormData((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { name: "", chapters: [] }],
    }))
  }

  const removeSubject = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((_, i) => i !== index),
    }))
  }

  const updateSubjectName = (index: number, name: string) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s, i) => (i === index ? { ...s, name } : s)),
    }))
  }

  const addChapter = (subjectIndex: number) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s, i) => (i === subjectIndex ? { ...s, chapters: [...s.chapters, ""] } : s)),
    }))
  }

  const removeChapter = (subjectIndex: number, chapterIndex: number) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s, i) =>
        i === subjectIndex ? { ...s, chapters: s.chapters.filter((_, ci) => ci !== chapterIndex) } : s,
      ),
    }))
  }

  const updateChapter = (subjectIndex: number, chapterIndex: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s, i) =>
        i === subjectIndex ? { ...s, chapters: s.chapters.map((c, ci) => (ci === chapterIndex ? value : c)) } : s,
      ),
    }))
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.fullName.trim().length > 0
      case 2:
        return formData.examType && formData.targetDate
      case 3:
        return formData.hoursPerDay >= 1 && formData.hoursPerDay <= 16
      case 4:
        return formData.subjects.length > 0 && formData.subjects.every((s) => s.name.trim())
      default:
        return false
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...formData }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to save onboarding data")
      }

      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-center gap-2 mb-8">
        <BookOpen className="h-7 w-7" />
        <span className="text-xl font-semibold">StudyAI</span>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>
            Step {step} of {totalSteps}
          </span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Step Content */}
      <Card className="border-0 shadow-lg">
        {step === 1 && (
          <>
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Welcome to StudyAI</CardTitle>
              <CardDescription>Let&apos;s personalize your study experience</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="fullName">What should we call you?</Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your name"
                    value={formData.fullName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                    className="h-12"
                  />
                </div>
                <p className="text-sm text-muted-foreground">Signed in as {userEmail}</p>
              </div>
            </CardContent>
          </>
        )}

        {step === 2 && (
          <>
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Select Your Exam</CardTitle>
              <CardDescription>We&apos;ll customize your study plan accordingly</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {EXAM_TYPES.map((exam) => (
                    <button
                      key={exam.value}
                      onClick={() => handleExamSelect(exam.value)}
                      className={`p-4 rounded-lg border text-left transition-all ${
                        formData.examType === exam.value
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="font-medium">{exam.label}</div>
                      <div className="text-xs text-muted-foreground">{exam.description}</div>
                    </button>
                  ))}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="targetDate">Target Exam Date</Label>
                  <Input
                    id="targetDate"
                    type="date"
                    value={formData.targetDate}
                    onChange={(e) => setFormData((prev) => ({ ...prev, targetDate: e.target.value }))}
                    className="h-12"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>
            </CardContent>
          </>
        )}

        {step === 3 && (
          <>
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Study Schedule</CardTitle>
              <CardDescription>How many hours can you dedicate daily?</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-6">
                <div className="grid gap-2">
                  <Label htmlFor="hoursPerDay">Hours per day</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id="hoursPerDay"
                      type="number"
                      min={1}
                      max={16}
                      value={formData.hoursPerDay}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          hoursPerDay: Number.parseInt(e.target.value) || 1,
                        }))
                      }
                      className="h-12 w-24"
                    />
                    <span className="text-muted-foreground">hours/day</span>
                  </div>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">
                    Based on your target date, you have approximately{" "}
                    <span className="font-medium text-foreground">
                      {formData.targetDate
                        ? Math.max(
                            0,
                            Math.ceil(
                              (new Date(formData.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
                            ),
                          )
                        : 0}{" "}
                      days
                    </span>{" "}
                    to prepare.
                  </p>
                </div>
              </div>
            </CardContent>
          </>
        )}

        {step === 4 && (
          <>
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Add Your Subjects</CardTitle>
              <CardDescription>Add chapters to each subject for detailed planning</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {formData.subjects.map((subject, sIndex) => (
                  <div key={sIndex} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Subject name"
                        value={subject.name}
                        onChange={(e) => updateSubjectName(sIndex, e.target.value)}
                        className="h-10"
                      />
                      <Button variant="ghost" size="icon" onClick={() => removeSubject(sIndex)} className="shrink-0">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-2 pl-4">
                      {subject.chapters.map((chapter, cIndex) => (
                        <div key={cIndex} className="flex items-center gap-2">
                          <Input
                            placeholder={`Chapter ${cIndex + 1}`}
                            value={chapter}
                            onChange={(e) => updateChapter(sIndex, cIndex, e.target.value)}
                            className="h-9 text-sm"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeChapter(sIndex, cIndex)}
                            className="h-9 w-9 shrink-0"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => addChapter(sIndex)}
                        className="text-muted-foreground"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add chapter
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="outline" onClick={addSubject} className="w-full bg-transparent">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Subject
                </Button>
              </div>
            </CardContent>
          </>
        )}

        {/* Error Display */}
        {error && (
          <div className="px-6 pb-4">
            <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between p-6 pt-4 border-t">
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 1 || isLoading}>
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          {step < totalSteps ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={!canProceed()}>
              Continue
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={!canProceed() || isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Study Plan
                </>
              )}
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

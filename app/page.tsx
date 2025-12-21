import { Button } from "@/components/ui/button"
import Link from "next/link"
import { BookOpen, BarChart3, Brain, Calendar, Sparkles, Target, TrendingUp, Zap } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-svh bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6" />
            <span className="text-lg font-semibold">StudyAI</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button size="sm">Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container px-4 md:px-6 py-20 md:py-32">
        <div className="flex flex-col items-center text-center gap-8 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-sm">
            <Sparkles className="h-4 w-4" />
            <span>AI-Powered Study Planning</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance">
            Master Any Exam with <span className="text-primary">Intelligent</span> Study Plans
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl text-pretty">
            StudyAI creates personalized study schedules, tracks your progress in real-time, and provides AI-driven
            insights to help you achieve your academic goals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/auth/sign-up">
              <Button size="lg" className="h-12 px-8">
                Start Free Trial
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="h-12 px-8 bg-transparent">
                See Features
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-muted/30">
        <div className="container px-4 md:px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "50K+", label: "Active Students" },
              { value: "95%", label: "Success Rate" },
              { value: "1M+", label: "Study Hours Tracked" },
              { value: "4.9", label: "App Rating" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container px-4 md:px-6 py-20 md:py-32">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need to Succeed</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Powerful features designed to optimize your study sessions and maximize results.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Brain,
              title: "AI Study Plans",
              description: "Get personalized study schedules that adapt to your progress and learning style.",
            },
            {
              icon: BarChart3,
              title: "Real-Time Analytics",
              description:
                "Track your progress with beautiful charts showing completion rates and productivity trends.",
            },
            {
              icon: Target,
              title: "Goal Tracking",
              description: "Set exam targets and milestones. Watch your progress toward your goals in real-time.",
            },
            {
              icon: Calendar,
              title: "Smart Scheduling",
              description: "Drag-and-drop task management with intelligent time allocation suggestions.",
            },
            {
              icon: Zap,
              title: "Productivity Insights",
              description: "AI analyzes your patterns to suggest optimal study times and break schedules.",
            },
            {
              icon: TrendingUp,
              title: "Progress Predictions",
              description: "See predicted completion dates and get warnings if you're falling behind.",
            },
          ].map((feature) => (
            <div key={feature.title} className="p-6 rounded-xl border bg-card hover:shadow-md transition-shadow">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Exams Supported */}
      <section className="border-y bg-muted/30">
        <div className="container px-4 md:px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Prepare for Any Exam</h2>
            <p className="text-muted-foreground">Pre-built templates and AI guidance for major competitive exams.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {["JEE", "NEET", "UPSC", "GATE", "CAT", "GRE", "GMAT", "Custom"].map((exam) => (
              <div key={exam} className="px-6 py-3 rounded-full border bg-background text-sm font-medium">
                {exam}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container px-4 md:px-6 py-20 md:py-32">
        <div className="bg-primary text-primary-foreground rounded-2xl p-8 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">Ready to Transform Your Study Routine?</h2>
          <p className="text-primary-foreground/80 max-w-xl mx-auto mb-8">
            Join thousands of students who are achieving their academic goals with AI-powered study planning.
          </p>
          <Link href="/auth/sign-up">
            <Button size="lg" variant="secondary" className="h-12 px-8">
              Get Started for Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="container px-4 md:px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              <span className="font-semibold">StudyAI</span>
            </div>
            <p className="text-sm text-muted-foreground">Built to help you succeed.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

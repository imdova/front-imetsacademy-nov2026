import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  PlayCircle,
  Target,
  Video,
  type LucideIcon,
} from "lucide-react";
import { routes } from "@/config/routes";
import { Button } from "@/components/ui/button";
import {
  getEnrollments,
  getLearningInsights,
  getLearningProgress,
  getStudentProfile,
  getUpcomingSessions,
  type EnrollmentStatus,
} from "@/features/student/data";

export const metadata: Metadata = { title: "Dashboard" };

const quickActions: { icon: LucideIcon; title: string; sub: string; href: string; bg: string; fg: string }[] = [
  { icon: PlayCircle, title: "Continue Learning", sub: "Resume your latest course", href: "#continue", bg: "bg-accent-50", fg: "text-accent-strong" },
  { icon: Layers, title: "My Courses", sub: "View all enrolled courses", href: routes.student.courses, bg: "bg-primary-50", fg: "text-primary" },
  { icon: Award, title: "My Certificates", sub: "Download your certificates", href: routes.student.certificates, bg: "bg-violet-50", fg: "text-violet" },
  { icon: CalendarDays, title: "Upcoming Sessions", sub: "Check your live sessions", href: "#sessions", bg: "bg-teal-50", fg: "text-teal" },
];

const statusBadge: Record<EnrollmentStatus, { label: string; cls: string; dot: boolean }> = {
  "in-progress": { label: "In Progress", cls: "bg-success text-on-dark", dot: true },
  completed: { label: "Completed", cls: "bg-primary text-on-dark", dot: true },
  "not-started": { label: "Not Started", cls: "bg-surface text-ink-muted", dot: false },
};

const cardGradients = ["from-primary to-navy-900", "from-teal to-navy-900", "from-violet to-navy-900"];

function ProgressRing({ value, size = 128, stroke = 13 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - value / 100);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={`${value}% complete`} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-primary-100)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={off}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="font-display" style={{ fontSize: 26, fontWeight: 800, fill: "var(--color-navy-900)" }}>
        {value}%
      </text>
    </svg>
  );
}

function Bar({ pct, tone = "success" }: { pct: number; tone?: "success" | "primary" }) {
  return (
    <span className="block h-2 w-full overflow-hidden rounded-pill bg-border">
      <span className="block h-full rounded-pill" style={{ width: `${pct}%`, background: tone === "success" ? "var(--color-success)" : "var(--color-primary)" }} />
    </span>
  );
}

function Card({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`rounded-xl border border-border bg-surface shadow-sm ${className ?? ""}`}>
      {children}
    </section>
  );
}

export default async function StudentDashboardPage() {
  const [profile, progress, enrollments, sessions, insights] = await Promise.all([
    getStudentProfile(),
    getLearningProgress(),
    getEnrollments(),
    getUpcomingSessions(),
    getLearningInsights(),
  ]);

  const firstName = profile.name.split(" ")[0];
  const featured = enrollments.find((e) => e.status === "in-progress") ?? enrollments[0];
  const featuredDone = featured ? Math.round((featured.lessons * featured.progress) / 100) : 0;
  const enrolledTop = enrollments.slice(0, 3);

  const insightTiles: { icon: LucideIcon; value: string; label: string; bg: string; fg: string }[] = [
    { icon: Clock, value: insights.learningTime, label: "Total Learning Time", bg: "bg-primary-50", fg: "text-primary" },
    { icon: PlayCircle, value: String(insights.lessonsCompleted), label: "Lessons Completed", bg: "bg-teal-50", fg: "text-teal" },
    { icon: Target, value: String(insights.modulesCompleted), label: "Modules Completed", bg: "bg-orange-50", fg: "text-orange" },
  ];

  return (
    <div className="space-y-5 p-4 md:p-6">
      {/* Welcome + progress */}
      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <div className="relative overflow-hidden rounded-xl bg-navy-900 text-on-dark shadow-sm">
          <Image src="/home/hero-building.webp" alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-900/80 to-navy-900/30" />
          <div aria-hidden className="absolute start-0 top-0 size-16 bg-accent" style={{ clipPath: "polygon(0 0,100% 0,0 100%)" }} />
          <div className="relative flex min-h-[200px] flex-col justify-center p-7">
            <h1 className="text-h1 text-on-dark">
              Welcome Back, {firstName}! <span aria-hidden>👋</span>
            </h1>
            <p className="text-body-lg mt-2 max-w-md text-on-dark-muted">
              Continue your learning journey and achieve your professional goals.
            </p>
          </div>
        </div>

        <Card className="p-6">
          <h2 className="text-h4 text-ink">Your Learning Progress</h2>
          <div className="mt-4 flex items-center gap-5">
            <ProgressRing value={progress.percent} />
            <dl className="flex-1 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary">
                  <Layers className="size-5" aria-hidden />
                </span>
                <div>
                  <dd className="font-display text-xl font-extrabold text-ink">
                    {progress.inProgress} / {progress.total}
                  </dd>
                  <dt className="text-caption text-ink-muted">Courses in Progress</dt>
                </div>
              </div>
              <div className="flex items-center gap-3 border-t border-border pt-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-50 text-accent-strong">
                  <Award className="size-5" aria-hidden />
                </span>
                <div>
                  <dd className="font-display text-xl font-extrabold text-ink">{progress.completed}</dd>
                  <dt className="text-caption text-ink-muted">Certificates Earned</dt>
                </div>
              </div>
            </dl>
          </div>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((q) => (
          <Link
            key={q.title}
            href={q.href}
            className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${q.bg} ${q.fg}`}>
              <q.icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-label text-ink">{q.title}</p>
              <p className="text-caption text-ink-muted">{q.sub}</p>
            </div>
            <ArrowRight className="size-4 text-ink-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        ))}
      </div>

      {/* Continue learning + sessions */}
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card id="continue" className="p-5">
          <header className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-h4 text-ink">
              <PlayCircle className="size-5 text-primary" aria-hidden /> Continue Learning
            </h2>
            <Link href={routes.student.courses} className="group inline-flex items-center gap-1 text-body-sm font-semibold text-primary">
              View All Courses <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </header>
          {featured ? (
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative grid h-32 w-full shrink-0 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-primary to-navy-900 sm:w-48">
                <GraduationCap className="absolute end-2 bottom-1 size-14 text-white/10" aria-hidden />
                <span className="grid size-11 place-items-center rounded-pill bg-white/90 text-primary">
                  <PlayCircle className="size-6" aria-hidden />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-success-50 px-2.5 py-1 text-caption font-bold text-success">
                  <span className="size-1.5 rounded-full bg-success" /> In Progress
                </span>
                <h3 className="text-h4 mt-2 text-ink">{featured.title}</h3>
                {featured.nextModule && <p className="text-body-sm text-ink-muted">{featured.nextModule}</p>}
                <div className="mt-3 flex items-center gap-3">
                  <Bar pct={featured.progress} />
                  <span className="text-body-sm font-bold text-ink">{featured.progress}%</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-ink-subtle">
                  <span className="inline-flex items-center gap-1.5"><PlayCircle className="size-4" aria-hidden /> {featuredDone} / {featured.lessons} Lessons</span>
                  <span className="inline-flex items-center gap-1.5"><Clock className="size-4" aria-hidden /> {featured.weeks} Weeks · {featured.level}</span>
                </div>
                <Button asChild className="mt-4">
                  <Link href={routes.student.courses}>Continue Learning <ArrowRight className="size-4" aria-hidden /></Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="grid size-12 place-items-center rounded-pill bg-primary-50 text-primary">
                <PlayCircle className="size-6" aria-hidden />
              </span>
              <p className="text-body-sm text-ink-muted">You&apos;re not enrolled in any course yet.</p>
              <Button asChild size="sm"><Link href={routes.courses}>Browse Courses</Link></Button>
            </div>
          )}
        </Card>

        <Card id="sessions" className="p-5">
          <header className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-h4 text-ink">
              <CalendarDays className="size-5 text-primary" aria-hidden /> Upcoming Live Sessions
            </h2>
            <Link href="#" className="group inline-flex items-center gap-1 text-body-sm font-semibold text-primary">
              View Calendar <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </header>
          {sessions.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <span className="grid size-10 place-items-center rounded-pill bg-surface-alt text-ink-subtle">
                <CalendarDays className="size-5" aria-hidden />
              </span>
              <p className="text-body-sm text-ink-muted">No upcoming live sessions.</p>
            </div>
          ) : (
          <ul className="space-y-3">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-50 text-accent-strong">
                  <Video className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-sm font-bold text-ink">{s.title}</p>
                  <p className="inline-flex items-center gap-1.5 text-caption text-ink-muted">
                    <CalendarDays className="size-3.5" aria-hidden /> {s.date} · {s.time}
                  </p>
                </div>
                {s.joinable ? (
                  <Button asChild size="sm"><Link href="#">Join</Link></Button>
                ) : (
                  <button type="button" aria-label="Add to calendar" className="grid size-9 place-items-center rounded-md border border-border text-ink-muted hover:border-primary hover:text-primary">
                    <CalendarPlus className="size-4" aria-hidden />
                  </button>
                )}
              </li>
            ))}
          </ul>
          )}
        </Card>
      </div>

      {/* Enrolled + insights */}
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-5">
          <header className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-h4 text-ink">
              <BookOpen className="size-5 text-primary" aria-hidden /> My Enrolled Courses
            </h2>
            <Link href={routes.student.courses} className="group inline-flex items-center gap-1 text-body-sm font-semibold text-primary">
              View All <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </header>
          {enrolledTop.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="grid size-12 place-items-center rounded-pill bg-primary-50 text-primary">
                <BookOpen className="size-6" aria-hidden />
              </span>
              <p className="text-body-sm text-ink-muted">You haven&apos;t enrolled in any courses yet.</p>
              <Button asChild size="sm"><Link href={routes.courses}>Explore Courses</Link></Button>
            </div>
          ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {enrolledTop.map((c, i) => {
              const badge = statusBadge[c.status];
              return (
                <div key={c.id} className="overflow-hidden rounded-lg border border-border">
                  <div className={`relative h-20 bg-gradient-to-br ${cardGradients[i % cardGradients.length]}`}>
                    <span className={`absolute start-2 top-2 inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                      {badge.dot && <span className="size-1 rounded-full bg-current opacity-80" />} {badge.label}
                    </span>
                    <GraduationCap className="absolute end-2 bottom-1 size-10 text-white/15" aria-hidden />
                  </div>
                  <div className="space-y-2 p-3">
                    <p className="line-clamp-2 min-h-[2.5em] text-body-sm font-bold leading-tight text-ink">{c.title}</p>
                    <div className="flex items-center gap-2">
                      <Bar pct={c.progress} tone={c.status === "completed" ? "primary" : "success"} />
                      <span className="text-caption font-bold text-ink">{c.progress}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 flex items-center gap-2 text-h4 text-ink">
            <BarChart3 className="size-5 text-primary" aria-hidden /> Learning Insights
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {insightTiles.map((t) => (
              <div key={t.label} className={`rounded-lg p-3 text-center ${t.bg}`}>
                <span className={`mx-auto flex size-9 items-center justify-center rounded-pill bg-surface ${t.fg}`}>
                  <t.icon className="size-5" aria-hidden />
                </span>
                <p className="font-display mt-2 text-lg font-extrabold text-ink">{t.value}</p>
                <p className="text-caption leading-tight text-ink-muted">{t.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-surface-alt p-3 text-caption text-ink-muted">
            <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
            You&apos;re ahead of 68% of learners this month — keep it up!
          </div>
        </Card>
      </div>
    </div>
  );
}

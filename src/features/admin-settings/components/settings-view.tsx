"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  Code2,
  CreditCard,
  Database,
  Globe,
  Info,
  Layers,
  Lock,
  Mail,
  Palette,
  Phone,
  Save,
  Settings,
  Trash2,
  Upload,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { Logo } from "@/components/layout/logo";
import { updatePlatformSettingsAction } from "@/features/admin-settings/actions";
import type {
  PlatformSettings,
  SecretKey,
  SettingsSecrets,
  SettingsUpdateInput,
} from "@/features/admin-settings/types";
import { cn } from "@/lib/utils";

type SectionKey =
  | "general"
  | "branding"
  | "email-templates"
  | "payments"
  | "integrations"
  | "notifications"
  | "roles"
  | "course-settings"
  | "enrollment"
  | "certificates"
  | "seo"
  | "localization"
  | "backup";

const SECTIONS: { key: SectionKey; label: string; icon: LucideIcon }[] = [
  { key: "general", label: "General Settings", icon: Settings },
  { key: "branding", label: "Site & Branding", icon: Palette },
  { key: "email-templates", label: "Email Templates", icon: Mail },
  { key: "payments", label: "Payment & Payouts", icon: CreditCard },
  { key: "integrations", label: "Integrations", icon: Code2 },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "roles", label: "User & Roles", icon: Users },
  { key: "course-settings", label: "Course Settings", icon: Layers },
  { key: "enrollment", label: "Enrollment & Access", icon: Lock },
  { key: "certificates", label: "Certificates", icon: Award },
  { key: "seo", label: "SEO & Analytics", icon: BarChart3 },
  { key: "localization", label: "Localization", icon: Globe },
  { key: "backup", label: "Backup & Maintenance", icon: Database },
];

export function SettingsView({ settings }: { settings: PlatformSettings }) {
  const router = useRouter();
  const { success, error } = useToast();
  const [section, setSection] = useState<SectionKey>("general");
  const current = SECTIONS.find((s) => s.key === section)!;

  const [form, setForm] = useState<PlatformSettings>(settings);
  const [secrets, setSecrets] = useState<Partial<SettingsSecrets>>({});
  const [saving, startSave] = useTransition();

  function set<K extends keyof PlatformSettings>(key: K, value: PlatformSettings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function setSecret(key: SecretKey, value: string) {
    setSecrets((prev) => ({ ...prev, [key]: value }));
  }

  const canSave = IMPLEMENTED.has(section);

  function save() {
    startSave(async () => {
      // Drop the read-only secret flags; include only secrets the user typed.
      const {
        smtpPasswordSet: _a,
        stripeSecretKeySet: _b,
        paypalSecretSet: _c,
        recaptchaSecretKeySet: _d,
        ...nonSecret
      } = form;
      void _a; void _b; void _c; void _d;
      const input: SettingsUpdateInput = { ...nonSecret };
      for (const key of Object.keys(secrets) as SecretKey[]) {
        const value = secrets[key];
        if (value && value.trim()) input[key] = value;
      }
      const res = await updatePlatformSettingsAction(input);
      if (res.ok) {
        success("Settings saved.");
        setSecrets({});
        router.refresh();
      } else {
        error(res.error);
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Sub-nav */}
      <nav className="rounded-xl border border-border bg-surface p-2">
        <ul className="space-y-1">
          {SECTIONS.map((s) => (
            <li key={s.key}>
              <button
                type="button"
                onClick={() => setSection(s.key)}
                aria-current={section === s.key ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-body-sm font-medium transition-colors",
                  section === s.key ? "bg-primary text-on-dark" : "text-ink-muted hover:bg-surface-alt hover:text-ink",
                )}
              >
                <s.icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="text-start">{s.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Content */}
      <div className="rounded-xl border border-border bg-surface p-5 md:p-6">
        <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <current.icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-h3 text-ink">{current.label}</h2>
              <p className="text-body-sm text-ink-muted">
                {SECTION_HINT[section] ?? `Manage your ${current.label.toLowerCase()}.`}
              </p>
            </div>
          </div>
          {canSave && (
            <Button className="shrink-0" onClick={save} disabled={saving}>
              <Save className="size-4" aria-hidden="true" />
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          )}
        </div>

        <SectionContent
          section={section}
          current={current}
          form={form}
          set={set}
          secrets={secrets}
          setSecret={setSecret}
        />
      </div>
    </div>
  );
}

/** Sections with a real, persisted form. The rest render a placeholder. */
const IMPLEMENTED = new Set<SectionKey>([
  "general",
  "notifications",
  "course-settings",
  "enrollment",
  "seo",
  "certificates",
  "localization",
  "payments",
  "branding",
  "email-templates",
  "integrations",
  "roles",
  "backup",
]);

const SECTION_HINT: Partial<Record<SectionKey, string>> = {
  general: "Configure the core settings of your IMETS Academy platform.",
  notifications: "Choose which events send email notifications to admins.",
  "course-settings": "Defaults and rules applied to courses across the catalog.",
  enrollment: "Control how learners enroll in and access courses.",
  seo: "Search-engine metadata and analytics for the public site.",
  certificates: "Completion certificates issued to learners.",
  localization: "Language and right-to-left layout preferences.",
  payments: "Commission, payouts, and which payment methods are accepted.",
  branding: "Logo, colors, footer, and social links for the public site.",
  "email-templates": "Sender identity, SMTP, and transactional email templates.",
  integrations: "Third-party keys and gateway credentials.",
  roles: "Default roles and account security policy.",
  backup: "Automated backups and maintenance mode.",
};

type FieldProps = {
  form: PlatformSettings;
  set: <K extends keyof PlatformSettings>(key: K, value: PlatformSettings[K]) => void;
};

type SecretSectionProps = FieldProps & {
  secrets: Partial<SettingsSecrets>;
  setSecret: (key: SecretKey, value: string) => void;
};

function SectionContent({
  section,
  current,
  form,
  set,
  secrets,
  setSecret,
}: SecretSectionProps & { section: SectionKey; current: (typeof SECTIONS)[number] }) {
  switch (section) {
    case "general":
      return <GeneralSettings form={form} set={set} />;
    case "notifications":
      return <NotificationSettings form={form} set={set} />;
    case "course-settings":
      return <CourseSettings form={form} set={set} />;
    case "enrollment":
      return <EnrollmentSettings form={form} set={set} />;
    case "seo":
      return <SeoSettings form={form} set={set} />;
    case "certificates":
      return <CertificateSettings form={form} set={set} />;
    case "localization":
      return <LocalizationSettings form={form} set={set} />;
    case "payments":
      return <PaymentSettings form={form} set={set} />;
    case "branding":
      return <BrandingSettings form={form} set={set} />;
    case "email-templates":
      return <EmailSettings form={form} set={set} secrets={secrets} setSecret={setSecret} />;
    case "integrations":
      return <IntegrationSettings form={form} set={set} secrets={secrets} setSecret={setSecret} />;
    case "roles":
      return <RoleSettings form={form} set={set} />;
    case "backup":
      return <BackupSettings form={form} set={set} />;
    default:
      return <Placeholder label={current.label} Icon={current.icon} />;
  }
}

function GeneralSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      {/* Platform Information */}
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Info className="size-5 text-primary" aria-hidden="true" />
          Platform Information
        </h3>
        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_240px]">
          <div className="space-y-5">
            <Field label="Platform Name" required>
              <input value={form.platformName} onChange={(e) => set("platformName", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Tagline">
              <input value={form.tagline} onChange={(e) => set("tagline", e.target.value)} className={inputCls} />
            </Field>
          </div>
          <div className="space-y-5">
            <Field label="Support Email" required>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute start-3 size-4 text-ink-subtle" aria-hidden="true" />
                <input type="email" value={form.supportEmail} onChange={(e) => set("supportEmail", e.target.value)} className={cn(inputCls, "ps-9")} />
              </div>
            </Field>
            <Field label="Contact Phone">
              <div className="relative flex items-center">
                <Phone className="pointer-events-none absolute start-3 size-4 text-ink-subtle" aria-hidden="true" />
                <input type="tel" value={form.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} className={cn(inputCls, "ps-9")} />
              </div>
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-body-sm font-semibold text-ink">Platform Logo</p>
            <div className="flex items-center gap-2 rounded-lg border border-border-input p-3">
              <div className="flex h-12 flex-1 items-center justify-center rounded-md bg-surface-alt">
                <Logo className="h-7 w-auto" />
              </div>
              <button type="button" aria-label="Upload logo" className="inline-flex size-9 items-center justify-center rounded-md border border-border-input text-ink-muted hover:border-primary hover:text-primary">
                <Upload className="size-4" aria-hidden="true" />
              </button>
              <button type="button" aria-label="Remove logo" className="inline-flex size-9 items-center justify-center rounded-md border border-border-input text-ink-muted hover:border-danger hover:text-danger">
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1 text-caption text-ink-subtle">Recommended: PNG or SVG, 200 × 60 px</p>
          </div>
        </div>
      </section>

      {/* Preferences + defaults */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border p-5">
          <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
            <Globe className="size-5 text-primary" aria-hidden="true" />
            Platform Preferences
          </h3>
          <ul className="mt-4 space-y-4">
            <PrefRow icon={Globe} title="Enable User Registration" hint="Allow new users to create accounts." checked={form.registration} onChange={(v) => set("registration", v)} />
            <PrefRow icon={Mail} title="Require Email Verification" hint="Users must verify their email before login." checked={form.emailVerify} onChange={(v) => set("emailVerify", v)} />
            <PrefRow icon={Users} title="Enable Guest Browsing" hint="Allow visitors to view courses without login." checked={form.guest} onChange={(v) => set("guest", v)} />
            <PrefRow icon={Lock} title="Maintenance Mode" hint="Put the platform in maintenance mode." checked={form.maintenance} onChange={(v) => set("maintenance", v)} />
          </ul>
        </section>

        <section className="rounded-xl border border-border p-5">
          <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
            <Layers className="size-5 text-primary" aria-hidden="true" />
            Default Settings
          </h3>
          <div className="mt-4 space-y-4">
            <SelectRow icon={Globe} label="Default Language" value={form.defaultLanguage} onChange={(v) => set("defaultLanguage", v)} options={["English", "العربية", "Français"]} />
            <SelectRow icon={Layers} label="Default Currency" value={form.defaultCurrency} onChange={(v) => set("defaultCurrency", v)} options={["USD ( $ )", "EGP ( £ )", "EUR ( € )", "SAR ( ﷼ )"]} />
            <SelectRow icon={Clock} label="Default Time Zone" value={form.defaultTimeZone} onChange={(v) => set("defaultTimeZone", v)} options={["(GMT+02:00) Cairo", "(GMT+03:00) Riyadh", "(GMT+04:00) Dubai"]} />
            <SelectRow icon={Calendar} label="Date Format" value={form.dateFormat} onChange={(v) => set("dateFormat", v)} options={["Oct 17, 2026", "17 Oct 2026", "17/10/2026", "2026-10-17"]} />
          </div>
        </section>
      </div>

      {/* Quick links */}
      <div className="grid gap-4 md:grid-cols-3">
        <QuickCard icon={Mail} title="Email Settings" desc="Configure SMTP and email templates for platform communications." />
        <QuickCard icon={CreditCard} title="Payment Gateways" desc="Set up and manage payment methods (Stripe, PayPal, etc.)." />
        <QuickCard icon={Code2} title="Integrations" desc="Connect with third-party tools (Zoom, Google, etc.)." />
      </div>
    </div>
  );
}

function NotificationSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Bell className="size-5 text-primary" aria-hidden="true" />
          Admin Email Notifications
        </h3>
        <ul className="mt-4 space-y-4">
          <PrefRow icon={Users} title="New Enrollment" hint="Email admins when a learner enrolls in a course." checked={form.notifyNewEnrollment} onChange={(v) => set("notifyNewEnrollment", v)} />
          <PrefRow icon={Award} title="New Course Review" hint="Email admins when a learner leaves a review." checked={form.notifyNewReview} onChange={(v) => set("notifyNewReview", v)} />
          <PrefRow icon={CreditCard} title="Payment Received" hint="Email admins when a payment succeeds." checked={form.notifyPaymentReceived} onChange={(v) => set("notifyPaymentReceived", v)} />
          <PrefRow icon={Mail} title="Weekly Digest" hint="Send a weekly summary of platform activity." checked={form.notifyWeeklyDigest} onChange={(v) => set("notifyWeeklyDigest", v)} />
        </ul>
      </section>
    </div>
  );
}

function CourseSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Layers className="size-5 text-primary" aria-hidden="true" />
          Catalog Rules
        </h3>
        <ul className="mt-4 space-y-4">
          <PrefRow icon={Lock} title="Require Approval Before Publish" hint="New courses need admin approval before going live." checked={form.coursesRequireApproval} onChange={(v) => set("coursesRequireApproval", v)} />
          <PrefRow icon={Award} title="Allow Course Reviews" hint="Let learners rate and review courses." checked={form.allowCourseReviews} onChange={(v) => set("allowCourseReviews", v)} />
          <PrefRow icon={Users} title="Auto-Enroll on Purchase" hint="Enroll learners automatically after a successful payment." checked={form.autoEnrollOnPurchase} onChange={(v) => set("autoEnrollOnPurchase", v)} />
        </ul>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Settings className="size-5 text-primary" aria-hidden="true" />
          Defaults
        </h3>
        <div className="mt-4">
          <SelectRow icon={Layers} label="Default Course Level" value={form.defaultCourseLevel} onChange={(v) => set("defaultCourseLevel", v)} options={["Beginner", "Intermediate", "Advanced", "All Levels"]} />
        </div>
      </section>
    </div>
  );
}

function EnrollmentSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Lock className="size-5 text-primary" aria-hidden="true" />
          Access Rules
        </h3>
        <ul className="mt-4 space-y-4">
          <PrefRow icon={Users} title="Allow Self-Enrollment" hint="Learners can enroll themselves in open courses." checked={form.allowSelfEnrollment} onChange={(v) => set("allowSelfEnrollment", v)} />
          <PrefRow icon={Lock} title="Enrollment Requires Approval" hint="Admins must approve each enrollment request." checked={form.enrollmentRequiresApproval} onChange={(v) => set("enrollmentRequiresApproval", v)} />
          <PrefRow icon={Clock} title="Drip Content" hint="Release course content gradually over time." checked={form.dripContent} onChange={(v) => set("dripContent", v)} />
        </ul>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Layers className="size-5 text-primary" aria-hidden="true" />
          Limits
        </h3>
        <div className="mt-4 max-w-xs">
          <Field label="Max Active Courses per Learner">
            <input
              type="number"
              min={0}
              value={form.maxActiveCourses}
              onChange={(e) => set("maxActiveCourses", Math.max(0, Number(e.target.value) || 0))}
              className={inputCls}
            />
            <p className="mt-1 text-caption text-ink-subtle">0 means unlimited.</p>
          </Field>
        </div>
      </section>
    </div>
  );
}

function SeoSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <BarChart3 className="size-5 text-primary" aria-hidden="true" />
          Search Metadata
        </h3>
        <div className="mt-4 space-y-5">
          <Field label="Meta Title">
            <input value={form.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} maxLength={160} className={inputCls} />
            <p className="mt-1 text-caption text-ink-subtle">{form.metaTitle.length}/160 characters</p>
          </Field>
          <Field label="Meta Description">
            <textarea
              value={form.metaDescription}
              onChange={(e) => set("metaDescription", e.target.value)}
              maxLength={320}
              rows={3}
              className={cn(inputCls, "h-auto py-3 leading-relaxed")}
            />
            <p className="mt-1 text-caption text-ink-subtle">{form.metaDescription.length}/320 characters</p>
          </Field>
        </div>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Code2 className="size-5 text-primary" aria-hidden="true" />
          Analytics
        </h3>
        <div className="mt-4 space-y-5">
          <div className="max-w-sm">
            <Field label="Google Analytics ID">
              <input value={form.googleAnalyticsId} onChange={(e) => set("googleAnalyticsId", e.target.value)} placeholder="G-XXXXXXXXXX" className={inputCls} />
            </Field>
          </div>
          <ul>
            <PrefRow icon={Globe} title="Enable Sitemap" hint="Generate a sitemap.xml for search engines." checked={form.enableSitemap} onChange={(v) => set("enableSitemap", v)} />
          </ul>
        </div>
      </section>
    </div>
  );
}

function CertificateSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Award className="size-5 text-primary" aria-hidden="true" />
          Certificates
        </h3>
        <ul className="mt-4 space-y-4">
          <PrefRow icon={Award} title="Issue Certificates" hint="Give learners a certificate when they complete a course." checked={form.certificatesEnabled} onChange={(v) => set("certificatesEnabled", v)} />
          <PrefRow icon={Palette} title="Show Platform Logo" hint="Display the IMETS Academy logo on certificates." checked={form.certificateShowLogo} onChange={(v) => set("certificateShowLogo", v)} />
        </ul>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Signatory Name">
            <input value={form.certificateSignatory} onChange={(e) => set("certificateSignatory", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Signatory Title">
            <input value={form.certificateSignatoryTitle} onChange={(e) => set("certificateSignatoryTitle", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Minimum Completion to Issue (%)">
            <input
              type="number"
              min={0}
              max={100}
              value={form.certificateMinCompletion}
              onChange={(e) => set("certificateMinCompletion", Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
              className={inputCls}
            />
          </Field>
        </div>
      </section>
    </div>
  );
}

function LocalizationSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Globe className="size-5 text-primary" aria-hidden="true" />
          Language & Layout
        </h3>
        <ul className="mt-4 space-y-4">
          <PrefRow icon={Globe} title="Right-to-Left (RTL) Layout" hint="Enable RTL layout for Arabic and other RTL languages." checked={form.rtlEnabled} onChange={(v) => set("rtlEnabled", v)} />
          <PrefRow icon={Globe} title="Auto-Detect Language" hint="Pick the visitor's language from their browser." checked={form.autoDetectLanguage} onChange={(v) => set("autoDetectLanguage", v)} />
        </ul>
        <div className="mt-5">
          <SelectRow icon={Globe} label="Fallback Language" value={form.fallbackLanguage} onChange={(v) => set("fallbackLanguage", v)} options={["English", "العربية", "Français"]} />
        </div>
      </section>
    </div>
  );
}

function PaymentSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <CreditCard className="size-5 text-primary" aria-hidden="true" />
          Payouts
        </h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <Field label="Platform Commission (%)">
            <input
              type="number"
              min={0}
              max={100}
              value={form.commissionPercent}
              onChange={(e) => set("commissionPercent", Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
              className={inputCls}
            />
          </Field>
          <Field label="Minimum Payout">
            <input
              type="number"
              min={0}
              value={form.minPayout}
              onChange={(e) => set("minPayout", Math.max(0, Number(e.target.value) || 0))}
              className={inputCls}
            />
          </Field>
          <Field label="Payout Schedule">
            <div className="relative flex items-center">
              <Calendar className="pointer-events-none absolute start-3 size-4 text-ink-subtle" aria-hidden="true" />
              <select
                value={form.payoutSchedule}
                onChange={(e) => set("payoutSchedule", e.target.value)}
                className={cn(inputCls, "cursor-pointer appearance-none ps-9 pe-9")}
              >
                {["Weekly", "Biweekly", "Monthly"].map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute end-3 size-4 text-ink-subtle" aria-hidden="true" />
            </div>
          </Field>
        </div>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <CreditCard className="size-5 text-primary" aria-hidden="true" />
          Accepted Methods
        </h3>
        <ul className="mt-4 space-y-4">
          <PrefRow icon={CreditCard} title="Credit / Debit (Stripe)" hint="Accept card payments via Stripe." checked={form.enableStripe} onChange={(v) => set("enableStripe", v)} />
          <PrefRow icon={CreditCard} title="PayPal" hint="Accept payments via PayPal." checked={form.enablePaypal} onChange={(v) => set("enablePaypal", v)} />
          <PrefRow icon={CreditCard} title="Bank Transfer" hint="Allow manual bank-transfer payments." checked={form.enableBankTransfer} onChange={(v) => set("enableBankTransfer", v)} />
        </ul>
        <p className="mt-4 text-caption text-ink-subtle">
          API keys and gateway credentials are managed under Integrations.
        </p>
      </section>
    </div>
  );
}

function BrandingSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Palette className="size-5 text-primary" aria-hidden="true" />
          Brand Identity
        </h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Logo URL">
            <input value={form.logoUrl} onChange={(e) => set("logoUrl", e.target.value)} placeholder="https://…/logo.svg" className={inputCls} />
          </Field>
          <Field label="Favicon URL">
            <input value={form.faviconUrl} onChange={(e) => set("faviconUrl", e.target.value)} placeholder="https://…/favicon.png" className={inputCls} />
          </Field>
          <ColorField label="Primary Color" value={form.primaryColor} onChange={(v) => set("primaryColor", v)} />
          <ColorField label="Accent Color" value={form.accentColor} onChange={(v) => set("accentColor", v)} />
        </div>
        <div className="mt-5">
          <Field label="Footer Text">
            <input value={form.footerText} onChange={(e) => set("footerText", e.target.value)} className={inputCls} />
          </Field>
        </div>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Globe className="size-5 text-primary" aria-hidden="true" />
          Social Links
        </h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Twitter / X"><input value={form.socialTwitter} onChange={(e) => set("socialTwitter", e.target.value)} placeholder="https://x.com/…" className={inputCls} /></Field>
          <Field label="LinkedIn"><input value={form.socialLinkedin} onChange={(e) => set("socialLinkedin", e.target.value)} placeholder="https://linkedin.com/company/…" className={inputCls} /></Field>
          <Field label="Facebook"><input value={form.socialFacebook} onChange={(e) => set("socialFacebook", e.target.value)} placeholder="https://facebook.com/…" className={inputCls} /></Field>
          <Field label="Instagram"><input value={form.socialInstagram} onChange={(e) => set("socialInstagram", e.target.value)} placeholder="https://instagram.com/…" className={inputCls} /></Field>
        </div>
      </section>
    </div>
  );
}

function EmailSettings({ form, set, secrets, setSecret }: SecretSectionProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Mail className="size-5 text-primary" aria-hidden="true" />
          Sender & SMTP
        </h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="From Name"><input value={form.emailFromName} onChange={(e) => set("emailFromName", e.target.value)} className={inputCls} /></Field>
          <Field label="From Address"><input type="email" value={form.emailFromAddress} onChange={(e) => set("emailFromAddress", e.target.value)} className={inputCls} /></Field>
          <Field label="SMTP Host"><input value={form.smtpHost} onChange={(e) => set("smtpHost", e.target.value)} placeholder="smtp.example.com" className={inputCls} /></Field>
          <Field label="SMTP Port"><input type="number" min={0} max={65535} value={form.smtpPort} onChange={(e) => set("smtpPort", Math.max(0, Number(e.target.value) || 0))} className={inputCls} /></Field>
          <Field label="SMTP Username"><input value={form.smtpUser} onChange={(e) => set("smtpUser", e.target.value)} className={inputCls} /></Field>
          <SecretField label="SMTP Password" isSet={form.smtpPasswordSet} value={secrets.smtpPassword ?? ""} onChange={(v) => setSecret("smtpPassword", v)} />
        </div>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Mail className="size-5 text-primary" aria-hidden="true" />
          Templates
        </h3>
        <p className="mt-1 text-caption text-ink-subtle">
          Use {"{{name}}"} and {"{{course}}"} as placeholders.
        </p>
        <div className="mt-4 space-y-5">
          <Field label="Welcome Email — Subject"><input value={form.emailWelcomeSubject} onChange={(e) => set("emailWelcomeSubject", e.target.value)} className={inputCls} /></Field>
          <Field label="Welcome Email — Body">
            <textarea value={form.emailWelcomeBody} onChange={(e) => set("emailWelcomeBody", e.target.value)} rows={4} className={cn(inputCls, "h-auto py-3 leading-relaxed")} />
          </Field>
          <Field label="Enrollment Email — Subject"><input value={form.emailEnrollmentSubject} onChange={(e) => set("emailEnrollmentSubject", e.target.value)} className={inputCls} /></Field>
          <Field label="Enrollment Email — Body">
            <textarea value={form.emailEnrollmentBody} onChange={(e) => set("emailEnrollmentBody", e.target.value)} rows={4} className={cn(inputCls, "h-auto py-3 leading-relaxed")} />
          </Field>
        </div>
      </section>
    </div>
  );
}

function IntegrationSettings({ form, set, secrets, setSecret }: SecretSectionProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <CreditCard className="size-5 text-primary" aria-hidden="true" />
          Payment Gateways
        </h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Stripe Publishable Key"><input value={form.stripePublishableKey} onChange={(e) => set("stripePublishableKey", e.target.value)} placeholder="pk_live_…" className={inputCls} /></Field>
          <SecretField label="Stripe Secret Key" isSet={form.stripeSecretKeySet} value={secrets.stripeSecretKey ?? ""} onChange={(v) => setSecret("stripeSecretKey", v)} placeholder="sk_live_…" />
          <Field label="PayPal Client ID"><input value={form.paypalClientId} onChange={(e) => set("paypalClientId", e.target.value)} className={inputCls} /></Field>
          <SecretField label="PayPal Secret" isSet={form.paypalSecretSet} value={secrets.paypalSecret ?? ""} onChange={(v) => setSecret("paypalSecret", v)} />
        </div>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Code2 className="size-5 text-primary" aria-hidden="true" />
          Other Services
        </h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Zoom API Key"><input value={form.zoomApiKey} onChange={(e) => set("zoomApiKey", e.target.value)} className={inputCls} /></Field>
          <Field label="reCAPTCHA Site Key"><input value={form.recaptchaSiteKey} onChange={(e) => set("recaptchaSiteKey", e.target.value)} className={inputCls} /></Field>
          <SecretField label="reCAPTCHA Secret Key" isSet={form.recaptchaSecretKeySet} value={secrets.recaptchaSecretKey ?? ""} onChange={(v) => setSecret("recaptchaSecretKey", v)} />
        </div>
        <ul className="mt-5">
          <PrefRow icon={Lock} title="Enable reCAPTCHA" hint="Protect sign-up and login forms with reCAPTCHA." checked={form.enableRecaptcha} onChange={(v) => set("enableRecaptcha", v)} />
        </ul>
      </section>
    </div>
  );
}

function RoleSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Users className="size-5 text-primary" aria-hidden="true" />
          Account Policy
        </h3>
        <div className="mt-4">
          <SelectRow icon={Users} label="Default Role for New Users" value={form.defaultUserRole} onChange={(v) => set("defaultUserRole", v)} options={["Student", "Instructor"]} />
        </div>
        <ul className="mt-4 space-y-4">
          <PrefRow icon={Users} title="Allow Admin Invites" hint="Admins can invite new team members by email." checked={form.allowAdminInvites} onChange={(v) => set("allowAdminInvites", v)} />
          <PrefRow icon={Layers} title="Instructors Can Publish" hint="Let instructors publish courses without admin review." checked={form.instructorsCanPublish} onChange={(v) => set("instructorsCanPublish", v)} />
          <PrefRow icon={Lock} title="Require Strong Passwords" hint="Enforce a minimum password strength at sign-up." checked={form.requireStrongPasswords} onChange={(v) => set("requireStrongPasswords", v)} />
        </ul>
        <div className="mt-5 max-w-xs">
          <Field label="Session Timeout (minutes)">
            <input type="number" min={5} max={43200} value={form.sessionTimeoutMins} onChange={(e) => set("sessionTimeoutMins", Math.max(5, Number(e.target.value) || 5))} className={inputCls} />
          </Field>
        </div>
      </section>
    </div>
  );
}

function BackupSettings({ form, set }: FieldProps) {
  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Database className="size-5 text-primary" aria-hidden="true" />
          Backups
        </h3>
        <ul className="mt-4 space-y-4">
          <PrefRow icon={Database} title="Automatic Backups" hint="Back up the database on a schedule." checked={form.autoBackupEnabled} onChange={(v) => set("autoBackupEnabled", v)} />
        </ul>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <SelectRow icon={Calendar} label="Backup Frequency" value={form.backupFrequency} onChange={(v) => set("backupFrequency", v)} options={["Daily", "Weekly", "Monthly"]} />
          <Field label="Retention (days)">
            <input type="number" min={1} max={3650} value={form.backupRetentionDays} onChange={(e) => set("backupRetentionDays", Math.max(1, Number(e.target.value) || 1))} className={inputCls} />
          </Field>
        </div>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h3 className="inline-flex items-center gap-2 text-h4 text-ink">
          <Lock className="size-5 text-primary" aria-hidden="true" />
          Maintenance
        </h3>
        <div className="mt-4">
          <Field label="Maintenance Message">
            <textarea value={form.maintenanceMessage} onChange={(e) => set("maintenanceMessage", e.target.value)} rows={3} className={cn(inputCls, "h-auto py-3 leading-relaxed")} />
            <p className="mt-1 text-caption text-ink-subtle">Shown to visitors when Maintenance Mode (General) is on.</p>
          </Field>
        </div>
      </section>
    </div>
  );
}

const inputCls =
  "h-11 w-full rounded-lg border border-border-input bg-surface px-4 text-body-sm text-ink outline-none placeholder:text-ink-subtle focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary-50";

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000";
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safe}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-border-input bg-surface p-1"
        />
        <input value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      </div>
    </Field>
  );
}

function SecretField({
  label,
  isSet,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  isSet: boolean;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      <div className="relative flex items-center">
        <Lock className="pointer-events-none absolute start-3 size-4 text-ink-subtle" aria-hidden="true" />
        <input
          type="password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="new-password"
          placeholder={isSet ? "•••••••• saved — leave blank to keep" : (placeholder ?? "Not set")}
          className={cn(inputCls, "ps-9")}
        />
      </div>
      {isSet && (
        <p className="mt-1 text-caption text-success">Configured. Enter a new value only to replace it.</p>
      )}
    </Field>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-body-sm font-semibold text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
    </div>
  );
}

function PrefRow({ icon: Icon, title, hint, checked, onChange }: { icon: LucideIcon; title: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <li className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-body-sm font-bold text-ink">{title}</p>
          <p className="text-caption text-ink-subtle">{hint}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={title} />
    </li>
  );
}

function SelectRow({ icon: Icon, label, value, onChange, options }: { icon: LucideIcon; label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-body-sm font-medium text-ink">{label}</span>
      <label className="relative inline-flex min-w-[180px] items-center">
        <Icon className="pointer-events-none absolute start-3 size-4 text-ink-subtle" aria-hidden="true" />
        <span className="sr-only">{label}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)} className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-border-input bg-surface ps-9 pe-9 text-body-sm font-medium text-ink outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary-50">
          {options.map((o) => (<option key={o} value={o}>{o}</option>))}
        </select>
        <ChevronDown className="pointer-events-none absolute end-3 size-4 text-ink-subtle" aria-hidden="true" />
      </label>
    </div>
  );
}

function QuickCard({ icon: Icon, title, desc }: { icon: LucideIcon; title: string; desc: string }) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-surface-alt/40 p-5">
      <span className="inline-flex items-center gap-2 text-h4 text-ink">
        <Icon className="size-5 text-primary" aria-hidden="true" />
        {title}
      </span>
      <p className="mt-2 flex-1 text-body-sm text-ink-muted">{desc}</p>
      <Button variant="outline-primary" size="sm" className="mt-4 self-start">
        Configure
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

function Placeholder({ label, Icon }: { label: string; Icon: LucideIcon }) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border px-6 py-20 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-primary-50 text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <p className="text-h4 text-ink">{label}</p>
      <p className="max-w-sm text-body-sm text-ink-subtle">
        This settings section isn’t available yet. It’s planned for an upcoming release.
      </p>
    </div>
  );
}

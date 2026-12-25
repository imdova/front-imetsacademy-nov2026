import type { Metadata } from "next";
import { SettingsView } from "@/features/admin-settings/components/settings-view";
import { getPlatformSettings } from "@/features/admin-settings/data";

export const metadata: Metadata = { title: "Settings · Admin" };

export default async function AdminSettingsPage() {
  const settings = await getPlatformSettings();
  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <div>
        <h1 className="text-h1 text-ink">Settings</h1>
        <p className="mt-1 text-body text-ink-muted">
          Manage and customize your platform, courses, users, and integrations.
        </p>
      </div>
      <SettingsView settings={settings} />
    </div>
  );
}

import { SettingsContent } from "./settings-content"
import { LogoutSection } from "./logout-section"

export default function SettingsPage() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure your Kronos dashboard.
        </p>
      </div>
      <SettingsContent />
      <LogoutSection />
    </div>
  )
}

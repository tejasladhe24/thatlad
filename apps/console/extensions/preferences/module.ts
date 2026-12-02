import { defineExtension } from "@thatlad/framework/extensions"

import PreferencesSettings from "./components/preferences-settings"

export default defineExtension(
  {
    name: "Preferences",
    description: "Appearance and account preferences",
    order: 90,
    activitySection: "secondary",
  },
  (contribute) => {
    contribute("settings", PreferencesSettings)
  }
)

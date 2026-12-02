import { useTheme } from "@/components/theme-provider"
import { useConsoleHost } from "@/host"
import { Separator } from "@workspace/ui/components/separator"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"

type Theme = "dark" | "light" | "system"

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

function isTheme(value: string | undefined): value is Theme {
  return value === "dark" || value === "light" || value === "system"
}

export default function PreferencesSettings(_props: { extensionId: string }) {
  const { theme, setTheme } = useTheme()
  const { consoleUserId, email } = useConsoleHost()

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-medium">Appearance</h3>
          <p className="text-xs text-muted-foreground">
            Choose light, dark, or follow the system preference. Press{" "}
            <kbd className="rounded-sm border px-1 font-mono text-[10px]">
              d
            </kbd>{" "}
            to toggle light and dark.
          </p>
        </div>
        <ToggleGroup
          value={[theme]}
          onValueChange={(next) => {
            const selected = next[0]
            if (isTheme(selected)) {
              setTheme(selected)
            }
          }}
          variant="outline"
          size="sm"
          aria-label="Color theme"
        >
          {THEME_OPTIONS.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-medium">Account</h3>
          <p className="text-xs text-muted-foreground">
            Signed-in console identity. Use the top bar to sign out.
          </p>
        </div>
        <dl className="grid gap-2 text-sm">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Email</dt>
            <dd className="font-medium">{email ?? "—"}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Console user id</dt>
            <dd className="font-mono text-xs break-all">{consoleUserId}</dd>
          </div>
        </dl>
      </section>
    </div>
  )
}

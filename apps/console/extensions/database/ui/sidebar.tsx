import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"

export default function DatabaseSidebar(_props: { extensionId: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="px-1 text-[11px] text-muted-foreground">
        Project-scoped BYO database connections. Secrets stay in the vault — the
        console only shows opaque refs.
      </p>
      <Separator />
      <Button
        variant="ghost"
        size="sm"
        className="justify-start"
        aria-pressed={true}
        data-active="true"
      >
        Connections
      </Button>
    </div>
  )
}

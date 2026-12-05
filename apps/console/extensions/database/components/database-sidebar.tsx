import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"

export default function DatabaseSidebar(_props: { extensionId: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="px-1 text-[11px] text-muted-foreground">
        Project-scoped BYO database connections. Connection secrets stay in the
        platform vault stub — this surface is registration UI, not the Vault
        product list.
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

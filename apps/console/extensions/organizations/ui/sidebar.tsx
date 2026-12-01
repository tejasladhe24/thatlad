import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"

export default function OrganizationsSidebar(_props: {
  extensionId: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="px-1 text-[11px] text-muted-foreground">
        Plane A — Organizations are client boundaries on the console.
      </p>
      <Separator />
      <Button variant="ghost" size="sm" className="justify-start">
        All organizations
      </Button>
      <Button variant="ghost" size="sm" className="justify-start" disabled>
        Members (soon)
      </Button>
    </div>
  )
}

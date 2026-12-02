import { V1_MODULE_IDS } from "@thatlad/config"
import { Badge } from "@workspace/ui/components/badge"
import { Separator } from "@workspace/ui/components/separator"

export default function ModulesSidebar(_props: { extensionId: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="px-1 text-[11px] text-muted-foreground">
        Toggle platform modules per Project.
      </p>
      <Separator />
      <div className="flex flex-wrap gap-1 px-1">
        {V1_MODULE_IDS.map((moduleId) => (
          <Badge key={moduleId} variant="outline">
            {moduleId}
          </Badge>
        ))}
      </div>
    </div>
  )
}

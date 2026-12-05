import { Separator } from "@workspace/ui/components/separator"

export default function DatabaseSidebar(_props: { extensionId: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="px-1 text-[11px] text-muted-foreground">
        Manage database connections for a Project.
      </p>
      <Separator />
    </div>
  )
}

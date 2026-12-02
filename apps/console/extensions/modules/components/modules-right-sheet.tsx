import { V1_MODULE_IDS } from "@thatlad/config"
import { Badge } from "@workspace/ui/components/badge"

const MODULE_BLURBS: Record<string, string> = {
  auth: "Console + app auth (Organizations, Workspaces, roles).",
  database: "BYO business DB connections for a Project.",
  deployments: "OCI build + cloud adapters (Cloudflare first).",
}

export default function ModulesRightSheet(_props: { extensionId: string }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      {V1_MODULE_IDS.map((moduleId) => (
        <div key={moduleId} className="flex flex-col gap-1">
          <Badge variant="secondary" className="w-fit">
            {moduleId}
          </Badge>
          <p className="text-xs text-muted-foreground">
            {MODULE_BLURBS[moduleId] ?? "Platform module."}
          </p>
        </div>
      ))}
    </div>
  )
}

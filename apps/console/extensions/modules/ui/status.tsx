import { Badge } from "@workspace/ui/components/badge"

export default function ModulesStatus(_props: { extensionId: string }) {
  return (
    <Badge variant="outline" className="font-mono text-[10px]">
      modules:auth+database+deployments
    </Badge>
  )
}

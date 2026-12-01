import { Button } from "@workspace/ui/components/button"

export default function ProjectsSidebar(_props: { extensionId: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Button variant="ghost" size="sm" className="justify-start">
        Projects
      </Button>
      <Button variant="ghost" size="sm" className="justify-start" disabled>
        Environments (soon)
      </Button>
    </div>
  )
}

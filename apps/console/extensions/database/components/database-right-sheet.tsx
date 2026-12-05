export default function DatabaseRightSheet(_props: { extensionId: string }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex flex-col gap-1">
        <p className="font-medium">Database connections</p>
        <p className="text-xs text-muted-foreground">
          Add a Postgres URL under a Project. thatlad stores it securely and
          won’t show the URL again. Use Vault for other secrets.
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-medium">What you see after save</p>
        <p className="text-xs text-muted-foreground">
          You’ll see the label and engine. The connection string stays hidden.
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-medium">Scope</p>
        <p className="text-xs text-muted-foreground">
          Connections belong to a Project in your Organization.
        </p>
      </div>
    </div>
  )
}

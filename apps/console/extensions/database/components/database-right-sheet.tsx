export default function DatabaseRightSheet(_props: { extensionId: string }) {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex flex-col gap-1">
        <p className="font-medium">BYO connections</p>
        <p className="text-xs text-muted-foreground">
          Register a Postgres URL once under a Project. The platform vaults the
          secret and returns an opaque connection ref — never a plaintext URL on
          list or get. Use the Vault rail for general secret handles.
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-medium">What you see after save</p>
        <p className="text-xs text-muted-foreground">
          Label, engine, and a <span className="font-mono">vault_…</span> ref.
          Connection strings are not stored in platform tables and are not shown
          in this UI.
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-medium">Glossary</p>
        <p className="text-xs text-muted-foreground">
          Scoped to a Plane A Project (an app owned by an Organization) — not a
          Workspace, and never called a “tenant.”
        </p>
      </div>
    </div>
  )
}

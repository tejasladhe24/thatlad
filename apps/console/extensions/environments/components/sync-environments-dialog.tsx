import { useForm } from "@tanstack/react-form"
import { useEffect, useMemo, useState, type ReactElement } from "react"
import { z } from "zod"

import type { ProjectEnvironment } from "@thatlad/environments"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

import {
  applyStubSync,
  buildStubSyncPlan,
  connectStubGitProvider,
  getProjectGitLink,
  listStubExistingRepos,
} from "../stub-git-hosting"
import type { BranchSyncPlan, ProjectGitLink, SyncRepoMode } from "../types"
import {
  formatFieldErrors,
  isFieldInvalid,
  zodFieldErrors,
} from "../utils/form-utils"

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

const createRepoSchema = z.object({
  owner: z.string().trim().min(1, "Owner is required"),
  name: z
    .string()
    .trim()
    .min(1, "Repository name is required")
    .regex(
      /^[A-Za-z0-9_.-]+$/,
      "Use letters, numbers, dots, underscores, or hyphens"
    ),
})

const selectRepoSchema = z.object({
  repoFullName: z.string().trim().min(1, "Choose a repository"),
})

type SyncStep = "provider" | "mode" | "configure" | "review"

type SyncEnvironmentsDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  projectName: string
  environments: ProjectEnvironment[]
  onSynced: (link: ProjectGitLink) => void
  onError: (message: string) => void
}

export function SyncEnvironmentsDialog({
  open,
  onOpenChange,
  projectId,
  projectName,
  environments,
  onSynced,
  onError,
}: SyncEnvironmentsDialogProps): ReactElement {
  const [step, setStep] = useState<SyncStep>("provider")
  const [link, setLink] = useState<ProjectGitLink | null>(null)
  const [mode, setMode] = useState<SyncRepoMode>("create")
  const [plan, setPlan] = useState<BranchSyncPlan | null>(null)
  const [busy, setBusy] = useState(false)

  const existingRepos = useMemo(
    () => (link ? listStubExistingRepos(projectId) : []),
    [link, projectId]
  )

  const createForm = useForm({
    defaultValues: { owner: "acme", name: "" },
    validators: {
      onSubmit: ({ value }) => {
        const result = createRepoSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: ({ value }) => {
      const repoFullName = `${value.owner.trim()}/${value.name.trim()}`
      const next = buildStubSyncPlan({
        projectId,
        environments,
        mode: "create",
        repoFullName,
      })
      setPlan(next)
      setStep("review")
    },
  })

  const selectForm = useForm({
    defaultValues: { repoFullName: existingRepos[0] ?? "" },
    validators: {
      onSubmit: ({ value }) => {
        const result = selectRepoSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: ({ value }) => {
      const next = buildStubSyncPlan({
        projectId,
        environments,
        mode: "select",
        repoFullName: value.repoFullName.trim(),
      })
      setPlan(next)
      setStep("review")
    },
  })

  useEffect(() => {
    if (!open) {
      setStep("provider")
      setMode("create")
      setPlan(null)
      setBusy(false)
      createForm.reset()
      selectForm.reset()
      return
    }
    const current = getProjectGitLink(projectId)
    setLink(current)
    setStep(current ? "mode" : "provider")
    createForm.setFieldValue(
      "name",
      projectName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "app"
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, projectId, projectName])

  useEffect(() => {
    if (existingRepos[0]) {
      selectForm.setFieldValue("repoFullName", existingRepos[0])
    }
  }, [existingRepos, selectForm])

  function connectProvider() {
    try {
      const next = connectStubGitProvider(projectId, "github")
      setLink(next)
      setStep("mode")
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not connect")
    }
  }

  function applySync() {
    if (!plan) return
    setBusy(true)
    try {
      const next = applyStubSync({ projectId, plan })
      onSynced(next)
      onOpenChange(false)
    } catch (err) {
      onError(err instanceof Error ? err.message : "Sync failed")
    } finally {
      setBusy(false)
    }
  }

  const title =
    step === "provider"
      ? "Connect git provider"
      : step === "mode"
        ? "Sync environments"
        : step === "configure"
          ? mode === "create"
            ? "Create repository"
            : "Select repository"
          : "Review sync"

  const description =
    step === "provider"
      ? "Connect GitHub to create or select a repository for this Project."
      : step === "mode"
        ? "Create a new repository or use one that already exists, then review branch changes before applying."
        : step === "configure"
          ? mode === "create"
            ? "Name the repository. Branches for each environment are created after you review the plan."
            : "Choose an existing repository. We’ll compare environment branches to it."
          : "Dry run — nothing has changed on the remote yet. Confirm to apply."

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {step === "provider" ? (
          <div className="flex flex-col gap-4">
            <div className="border border-border p-3">
              <p className="text-sm font-medium">GitHub</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Connect your GitHub organization to manage repositories and
                branches for this Project.
              </p>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="button" onClick={connectProvider}>
                Connect GitHub
              </Button>
            </DialogFooter>
          </div>
        ) : null}

        {step === "mode" ? (
          <div className="flex flex-col gap-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                className={`border p-3 text-left ${
                  mode === "create"
                    ? "border-foreground"
                    : "border-border hover:border-foreground/40"
                }`}
                onClick={() => setMode("create")}
              >
                <p className="text-sm font-medium">Create repository</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Start from scratch and create environment branches.
                </p>
              </button>
              <button
                type="button"
                className={`border p-3 text-left ${
                  mode === "select"
                    ? "border-foreground"
                    : "border-border hover:border-foreground/40"
                }`}
                onClick={() => setMode("select")}
              >
                <p className="text-sm font-medium">Select existing</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Link a repository you already have on GitHub.
                </p>
              </button>
            </div>
            {environments.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add at least one environment before syncing branches.
              </p>
            ) : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={environments.length === 0}
                onClick={() => setStep("configure")}
              >
                Continue
              </Button>
            </DialogFooter>
          </div>
        ) : null}

        {step === "configure" && mode === "create" ? (
          <form
            noValidate
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void createForm.handleSubmit()
            }}
          >
            <FieldGroup>
              <createForm.Field name="owner">
                {(field) => {
                  const isInvalid = isFieldInvalid(
                    field.state.meta,
                    createForm.state.submissionAttempts
                  )
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="sync-owner">Owner</FieldLabel>
                      <Input
                        id="sync-owner"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        autoComplete="off"
                      />
                      {isInvalid ? (
                        <FieldError>
                          {formatFieldErrors(field.state.meta.errors)}
                        </FieldError>
                      ) : null}
                    </Field>
                  )
                }}
              </createForm.Field>
              <createForm.Field name="name">
                {(field) => {
                  const isInvalid = isFieldInvalid(
                    field.state.meta,
                    createForm.state.submissionAttempts
                  )
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="sync-repo-name">
                        Repository name
                      </FieldLabel>
                      <Input
                        id="sync-repo-name"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        autoComplete="off"
                        autoFocus
                      />
                      {isInvalid ? (
                        <FieldError>
                          {formatFieldErrors(field.state.meta.errors)}
                        </FieldError>
                      ) : null}
                    </Field>
                  )
                }}
              </createForm.Field>
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("mode")}
              >
                Back
              </Button>
              <Button type="submit">Review dry run</Button>
            </DialogFooter>
          </form>
        ) : null}

        {step === "configure" && mode === "select" ? (
          <form
            noValidate
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void selectForm.handleSubmit()
            }}
          >
            <FieldGroup>
              <selectForm.Field name="repoFullName">
                {(field) => {
                  const isInvalid = isFieldInvalid(
                    field.state.meta,
                    selectForm.state.submissionAttempts
                  )
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="sync-existing-repo">
                        Repository
                      </FieldLabel>
                      <select
                        id="sync-existing-repo"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        className={selectClassName}
                      >
                        {existingRepos.length === 0 ? (
                          <option value="">No repositories found</option>
                        ) : (
                          existingRepos.map((repo) => (
                            <option key={repo} value={repo}>
                              {repo}
                            </option>
                          ))
                        )}
                      </select>
                      {isInvalid ? (
                        <FieldError>
                          {formatFieldErrors(field.state.meta.errors)}
                        </FieldError>
                      ) : null}
                    </Field>
                  )
                }}
              </selectForm.Field>
            </FieldGroup>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("mode")}
              >
                Back
              </Button>
              <Button type="submit" disabled={existingRepos.length === 0}>
                Review dry run
              </Button>
            </DialogFooter>
          </form>
        ) : null}

        {step === "review" && plan ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm">
              <span className="font-medium">{plan.repoFullName}</span>
              <span className="text-muted-foreground">
                {" "}
                · {plan.mode === "create" ? "New repository" : "Existing"}
              </span>
            </p>
            <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto border border-border p-3 text-sm">
              {plan.items.map((item) => (
                <li
                  key={item.environmentId}
                  className="flex flex-wrap items-baseline justify-between gap-2"
                >
                  <span>
                    <span className="font-medium">{item.environmentName}</span>
                    <span className="ml-2 font-mono text-xs text-muted-foreground">
                      {item.branch}
                    </span>
                  </span>
                  <span className="text-muted-foreground">{item.detail}</span>
                </li>
              ))}
            </ul>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("configure")}
                disabled={busy}
              >
                Back
              </Button>
              <Button
                type="button"
                onClick={applySync}
                disabled={busy || plan.items.length === 0}
              >
                {busy ? "Syncing…" : "Sync"}
              </Button>
            </DialogFooter>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

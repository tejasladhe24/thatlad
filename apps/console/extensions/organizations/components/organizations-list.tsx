import { useForm } from "@tanstack/react-form"
import { useCallback, useEffect, useState, type ReactElement } from "react"
import { z } from "zod"

import { usePlatformClient, type Organization } from "@thatlad/framework/client"
import { useContributions, useShellContext } from "@thatlad/framework/shell"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

import { orgListActions } from "../contribution-points"
import { formatFieldErrors, zodFieldErrors } from "../utils/form-utils"

const createOrgSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
})

export function OrganizationsList(): ReactElement {
  const platform = usePlatformClient()
  const { store } = useShellContext()
  const listActions = useContributions(orgListActions)
  const [items, setItems] = useState<Organization[]>([])
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    const result = await platform.listOrganizations()
    setItems(result.items)
  }, [platform])

  useEffect(() => {
    void refresh().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load")
    })
  }, [refresh])

  const form = useForm({
    defaultValues: { name: "" },
    validators: {
      onSubmit: ({ value }) => {
        const result = createOrgSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        await platform.createOrganization({ name: value.name.trim() })
        form.reset()
        await refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : "Create failed")
      }
    },
  })

  return (
    <div className="flex h-full min-h-full flex-col gap-4 bg-background p-6 text-foreground">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Organizations
          </h1>
          <p className="text-sm text-muted-foreground">
            Plane A — console Organizations your clients join (like a Vercel
            team).
          </p>
        </div>
        {listActions.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {listActions.map((action) => (
              <Button
                key={action.id}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void Promise.resolve(
                    action.run({
                      navigate: (viewId) => store.setActiveViewId(viewId),
                      openRightSheet: (extensionId) =>
                        store.openRightSheet(extensionId),
                    })
                  )
                }}
              >
                {action.label}
              </Button>
            ))}
          </div>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create organization</CardTitle>
          <CardDescription>
            Owners become the first Organization Member with the owner role.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            noValidate
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field name="name">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor="org-name">Name</FieldLabel>
                      <Input
                        id="org-name"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        placeholder="ClientA"
                      />
                      {isInvalid ? (
                        <FieldError>
                          {formatFieldErrors(field.state.meta.errors)}
                        </FieldError>
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
            </FieldGroup>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" disabled={isSubmitting}>
                  Create organization
                </Button>
              )}
            </form.Subscribe>
          </form>
        </CardContent>
      </Card>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {items.length === 0 ? (
        <Empty className="border border-dashed border-border">
          <EmptyHeader>
            <EmptyTitle>No organizations yet</EmptyTitle>
            <EmptyDescription>
              Create your first Organization to start attaching Projects.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.id}>
              <Card size="sm">
                <CardContent className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.slug}
                    </div>
                  </div>
                  <Badge variant="outline" className="font-mono">
                    {item.id}
                  </Badge>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

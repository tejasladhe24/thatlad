import { useForm } from "@tanstack/react-form"
import { type ReactElement } from "react"
import { z } from "zod"

import { ORG_ROLES, type OrgRole } from "@thatlad/config"
import { usePlatformClient } from "@thatlad/framework/client"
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

import { useConsoleHost } from "@/host"
import { reportError } from "@thatlad/framework/shell"

import { formatFieldErrors, zodFieldErrors } from "../utils/form-utils"

const inviteSchema = z.object({
  consoleUserId: z.string().trim().min(1, "User ID is required"),
  role: z.enum(ORG_ROLES),
})

const selectClassName =
  "h-8 w-full min-w-0 rounded-none border border-input bg-transparent px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"

type InviteMemberDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onInvited: () => Promise<void>
}

export function InviteMemberDialog({
  open,
  onOpenChange,
  onInvited,
}: InviteMemberDialogProps): ReactElement {
  const platform = usePlatformClient()
  const { organizationId } = useConsoleHost()

  const form = useForm({
    defaultValues: {
      consoleUserId: "",
      role: "member" as OrgRole,
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = inviteSchema.safeParse(value)
        if (result.success) return undefined
        return { fields: zodFieldErrors(result.error.issues) }
      },
    },
    onSubmit: async ({ value }) => {
      try {
        await platform.inviteMember(organizationId, {
          consoleUserId: value.consoleUserId.trim(),
          role: value.role,
        })
        form.reset()
        onOpenChange(false)
        await onInvited()
      } catch (err) {
        reportError(err, "Invite failed")
      }
    },
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          form.reset()
        }
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite member</DialogTitle>
          <DialogDescription>
            Add someone to this Organization by their ConsoleUser ID.
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <FieldGroup>
            <form.Field name="consoleUserId">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid || undefined}>
                    <FieldLabel htmlFor={field.name}>User ID</FieldLabel>
                    <Input
                      id={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      placeholder="user_…"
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
            </form.Field>

            <form.Field name="role">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Role</FieldLabel>
                  <select
                    id={field.name}
                    className={selectClassName}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) =>
                      field.handleChange(event.target.value as OrgRole)
                    }
                  >
                    {ORG_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Inviting…" : "Invite"}
                </Button>
              )}
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

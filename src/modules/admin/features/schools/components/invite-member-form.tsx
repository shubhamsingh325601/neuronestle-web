"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { toast } from "../../../notifications/toast";
import { ADMIN_ROUTES } from "../../../navigation/paths";
import { ErrorCode, isApiError } from "../../../lib/api-errors";
import { Button } from "../../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../ui/card";
import { Field } from "../../../ui/field";
import { Input } from "../../../ui/input";
import { roleLabel } from "../../users/role-label";
import {
  emptyInviteMemberForm,
  parseInviteMemberForm,
  type InviteMemberFieldErrors,
  type InviteMemberFormValues,
} from "../api/form";
import { SCHOOL_STAFF_ROLES } from "../api/types";
import { useInviteSchoolMember } from "../hooks/use-schools";

const SELECT_CLASS =
  "h-11 rounded-xl border border-input bg-background px-4 text-sm transition-colors disabled:opacity-50 aria-invalid:border-destructive";

/** Screen copy for a failed invite, decided by `code`. Field-level problems are returned separately. */
export function describeInviteMemberError(error: unknown): { form?: string; fields?: InviteMemberFieldErrors } {
  if (isApiError(error)) {
    switch (error.code) {
      case ErrorCode.RoleMismatch:
        return { fields: { email: "An account with this email already exists with a different role." } };
      case ErrorCode.AlreadyAMember:
        return { fields: { email: "This person already holds that role at this school." } };
      case ErrorCode.RoleNotInvitable:
        return { fields: { role: "That role can't be invited this way." } };
      case ErrorCode.EmailAlreadyRegistered:
        return { fields: { email: "This email address is already registered. Use a different one." } };
      case ErrorCode.ValidationError:
        return { form: error.errors.length > 0 ? error.errors.join(" ") : "Some details were not accepted. Check them and try again." };
      case ErrorCode.RateLimited:
        return {
          form:
            error.retryAfter !== undefined
              ? `Too many requests. Wait ${error.retryAfter} second${error.retryAfter === 1 ? "" : "s"} and try again.`
              : "Too many requests. Wait a moment and try again.",
        };
      case ErrorCode.BackendUnreachable:
        return { form: "The NeuroNestle service could not be reached. Nothing was sent; try again shortly." };
      case ErrorCode.InsufficientPermissions:
      case ErrorCode.Forbidden:
        return { form: "Your account is not allowed to invite staff to this school." };
    }
  }
  return { form: "The invitation could not be created. Please try again." };
}

export function InviteMemberForm({ schoolId }: { schoolId: string }) {
  const router = useRouter();
  const invite = useInviteSchoolMember(schoolId);
  const [values, setValues] = useState<InviteMemberFormValues>(emptyInviteMemberForm);
  const [errors, setErrors] = useState<InviteMemberFieldErrors>({});
  const [formError, setFormError] = useState<string | undefined>();

  const set = (name: keyof InviteMemberFormValues) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues((current) => ({ ...current, [name]: event.target.value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (invite.isPending) return;
    setFormError(undefined);
    const parsed = parseInviteMemberForm(values);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    invite.mutate(parsed.input, {
      onSuccess: (member) => {
        // The backend sends the setup email best-effort (or none at all, if they already had an
        // account), so the membership exists either way.
        toast.success(`${member.userName} added as ${roleLabel(member.role)}`);
        router.push(`${ADMIN_ROUTES.schools}/${encodeURIComponent(schoolId)}`);
      },
      onError: (error) => {
        const copy = describeInviteMemberError(error);
        setErrors(copy.fields ?? {});
        setFormError(copy.form);
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid max-w-xl gap-6">
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{formError}</p>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            If this email already has an account with a matching role, they are added straight away with no
            email sent. Otherwise they receive a link to set a password and activate their account.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" error={errors.name}>
            <Input value={values.name} onChange={set("name")} autoComplete="off" maxLength={120} placeholder="Jordan Lee" disabled={invite.isPending} />
          </Field>
          <Field label="Email address" error={errors.email}>
            <Input type="email" value={values.email} onChange={set("email")} autoComplete="off" maxLength={254} placeholder="jordan.lee@example.com" disabled={invite.isPending} />
          </Field>
          <Field label="Role at this school" error={errors.role} className="sm:col-span-2">
            <select
              value={values.role}
              onChange={set("role")}
              className={SELECT_CLASS}
              disabled={invite.isPending}
              aria-invalid={errors.role ? true : undefined}
            >
              <option value="" disabled>
                Choose a role
              </option>
              {SCHOOL_STAFF_ROLES.map((role) => (
                <option key={role} value={role}>
                  {roleLabel(role)}
                </option>
              ))}
            </select>
          </Field>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={invite.isPending}>
          {invite.isPending ? "Sending invitation…" : "Send invitation"}
        </Button>
        <Button variant="ghost" asChild>
          <Link href={`${ADMIN_ROUTES.schools}/${encodeURIComponent(schoolId)}`}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

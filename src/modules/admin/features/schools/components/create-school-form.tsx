"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { toast } from "../../../notifications/toast";
import { ErrorCode, isApiError } from "../../../lib/api-errors";
import { ADMIN_ROUTES } from "../../../navigation/paths";
import { Button } from "../../../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../ui/card";
import { Field } from "../../../ui/field";
import { Input } from "../../../ui/input";
import { emptyCreateSchoolForm, parseCreateSchoolForm, type CreateSchoolFieldErrors, type CreateSchoolFormValues } from "../api/form";
import { SCHOOL_NAME_MAX } from "../api/types";
import { useCreateSchool } from "../hooks/use-schools";

function describeCreateError(error: unknown): string {
  if (isApiError(error)) {
    switch (error.code) {
      case ErrorCode.ValidationError:
        return error.errors.length > 0 ? error.errors.join(" ") : "Some details were not accepted. Check them and try again.";
      case ErrorCode.InsufficientPermissions:
        return "Your account is not allowed to onboard a school.";
    }
  }
  return "The school could not be created. Please try again.";
}

export function CreateSchoolForm() {
  const router = useRouter();
  const create = useCreateSchool();
  const [values, setValues] = useState<CreateSchoolFormValues>(emptyCreateSchoolForm);
  const [errors, setErrors] = useState<CreateSchoolFieldErrors>({});
  const [formError, setFormError] = useState<string | undefined>();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (create.isPending) return;
    setFormError(undefined);
    const parsed = parseCreateSchoolForm(values);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    create.mutate(parsed.input, {
      onSuccess: (school) => {
        toast.success(`${school.name} onboarded`);
        router.push(`${ADMIN_ROUTES.schools}/${encodeURIComponent(school.id)}`);
      },
      onError: (error) => setFormError(describeCreateError(error)),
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
          <CardTitle>School</CardTitle>
        </CardHeader>
        <CardContent>
          <Field label="School name" error={errors.name}>
            <Input
              value={values.name}
              onChange={(event) => {
                setValues({ name: event.target.value });
                if (errors.name) setErrors({});
              }}
              autoComplete="off"
              maxLength={SCHOOL_NAME_MAX}
              placeholder="Riverside Primary School"
              disabled={create.isPending}
            />
          </Field>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Creating…" : "Create school"}
        </Button>
        <Button variant="ghost" asChild>
          <Link href={ADMIN_ROUTES.schools}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

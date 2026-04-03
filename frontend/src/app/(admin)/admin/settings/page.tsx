"use client";

import { useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { updatePassword } from "@/lib/api";
import { PasswordFormValues, passwordSchema } from "@/lib/schemas";

function scorePassword(password: string): "Weak" | "Fair" | "Good" | "Strong" {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  if (score <= 1) return "Weak";
  if (score === 2) return "Fair";
  if (score === 3) return "Good";
  return "Strong";
}

export default function SettingsPage() {
  const { pushToast } = useToast();
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isValid },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    mode: "onBlur",
  });

  const newPassword = useWatch({ control, name: "newPassword", defaultValue: "" });
  const strength = useMemo(() => scorePassword(newPassword), [newPassword]);

  const mutation = useMutation({
    mutationFn: (values: PasswordFormValues) =>
      updatePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
    onSuccess: () => {
      pushToast({
        kind: "success",
        title: "Password changed successfully",
      });
      reset();
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Could not update password",
        description: "Please verify your current password and try again.",
      });
    },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold">Settings</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">Update your admin credentials and account security.</p>
      </header>

      <form className="space-y-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-6" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
        <Input
          id="currentPassword"
          label="Current Password"
          requiredField
          type="password"
          {...register("currentPassword")}
          error={errors.currentPassword?.message}
        />
        <Input
          id="newPassword"
          label="New Password"
          requiredField
          type="password"
          {...register("newPassword")}
          error={errors.newPassword?.message}
        />
        <p className="text-sm text-[var(--color-muted)]">Strength: {strength}</p>
        <Input
          id="confirmNewPassword"
          label="Confirm New Password"
          requiredField
          type="password"
          {...register("confirmNewPassword")}
          error={errors.confirmNewPassword?.message}
        />

        <Button type="submit" isLoading={isSubmitting || mutation.isPending} disabled={!isValid}>
          Save Password
        </Button>
      </form>
    </div>
  );
}

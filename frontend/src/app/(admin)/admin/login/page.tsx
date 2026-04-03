"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginAdmin } from "@/lib/api";
import { LoginFormValues, loginSchema } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export default function AdminLoginPage() {
  const router = useRouter();
  const { pushToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      usernameOrEmail: "",
      password: "",
    },
  });

  const mutation = useMutation({
    mutationFn: loginAdmin,
    onSuccess: (data) => {
      document.cookie = `admin_token=${data.token}; path=/; max-age=${60 * 60 * 8}; samesite=lax`;
      pushToast({
        kind: "success",
        title: "Signed in successfully",
      });
      router.push("/admin");
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Login failed",
        description: "Please verify your credentials and try again.",
      });
    },
  });

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        <h1 className="text-2xl font-semibold">Admin Login</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">Sign in to manage website content.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
          <Input
            id="usernameOrEmail"
            label="Email or Username"
            requiredField
            autoFocus
            {...register("usernameOrEmail")}
            error={errors.usernameOrEmail?.message}
          />
          <Input
            id="password"
            label="Password"
            type="password"
            requiredField
            {...register("password")}
            error={errors.password?.message}
          />

          <Button type="submit" isLoading={isSubmitting || mutation.isPending} disabled={!isValid}>
            Login
          </Button>
        </form>

        <Link href="/admin/settings" className="mt-4 inline-block text-sm text-[var(--color-primary)]">
          Change Password
        </Link>
      </div>
    </div>
  );
}

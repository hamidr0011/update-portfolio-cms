"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { sendContactMessage } from "@/lib/api";
import { ContactFormValues, contactSchema } from "@/lib/schemas";

export default function ContactPage() {
  const { pushToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isValid },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: sendContactMessage,
    onSuccess: () => {
      pushToast({
        kind: "success",
        title: "Message sent successfully",
        description: `${new Date().toLocaleTimeString()} - Thanks! I will get back to you soon.`,
      });
      reset();
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Could not send your message",
        description: "Please review your details and try again.",
      });
    },
  });

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header className="space-y-3 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Get in Touch</h1>
        <p className="text-[var(--color-muted)]">
          Tell me about your project, technical challenge, or collaboration idea.
        </p>
      </header>

      <form
        className="space-y-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
      >
        <Input
          id="name"
          label="Name"
          requiredField
          autoFocus
          {...register("name")}
          error={errors.name?.message}
        />
        <Input
          id="email"
          label="Email"
          type="email"
          requiredField
          {...register("email")}
          error={errors.email?.message}
        />
        <Input id="subject" label="Subject" {...register("subject")} error={errors.subject?.message} />
        <Textarea
          id="message"
          label="Message"
          requiredField
          rows={6}
          {...register("message")}
          error={errors.message?.message}
        />

        <Button type="submit" isLoading={isSubmitting || mutation.isPending} disabled={!isValid}>
          Send Message
        </Button>
      </form>
    </div>
  );
}

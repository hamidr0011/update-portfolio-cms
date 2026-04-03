"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { getSiteSettings, updateSiteSettings } from "@/lib/api";
import { useAutosave } from "@/lib/use-autosave";

export default function HomepageEditorPage() {
  const { pushToast } = useToast();
  const { data } = useQuery({
    queryKey: ["site-settings"],
    queryFn: getSiteSettings,
  });

  const [description, setDescription] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [autosaveState, setAutosaveState] = useState("Idle");

  const mutation = useMutation({
    mutationFn: (payload: string) => updateSiteSettings({ aboutText: payload }),
    onSuccess: () => {
      pushToast({ kind: "success", title: "Homepage content saved" });
    },
    onError: () => {
      pushToast({
        kind: "error",
        title: "Could not save homepage content",
        description: "Please check your connection and try again.",
      });
    },
  });

  useAutosave({
    value: description || data?.aboutText || "",
    enabled: Boolean(description || data?.aboutText),
    onSave: async (value) => {
      setAutosaveState("Saving...");
      localStorage.setItem("homepage-about-draft", value);
      setAutosaveState("Saved");
    },
  });

  const preview = useMemo(
    () => (isDirty ? description : data?.aboutText ?? description) || "About section preview will appear here.",
    [data?.aboutText, description, isDirty],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h1 className="text-2xl font-semibold">Homepage Content Editor</h1>
        <p className="text-sm text-[var(--color-muted)]">
          This text appears in the About section on your homepage.
        </p>
        <Textarea
          id="homepage-description"
          label="Homepage Description"
          rows={12}
          value={isDirty ? description : data?.aboutText ?? description}
          onChange={(event) => {
            setDescription(event.target.value);
            setIsDirty(true);
          }}
        />
        <p className="text-xs text-[var(--color-muted)]">{autosaveState}</p>
        <Button onClick={() => mutation.mutate(description)} isLoading={mutation.isPending}>
          Save
        </Button>
      </section>

      <section className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-xl font-semibold">Live Preview</h2>
        <p className="mt-4 leading-7 text-[var(--color-muted)]">{preview}</p>
      </section>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Table, Td, Th } from "@/components/ui/table";
import { getContactMessages } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function AdminContactsPage() {
  const [query, setQuery] = useState("");

  const contactsQuery = useQuery({
    queryKey: ["admin-contacts"],
    queryFn: getContactMessages,
  });

  const filteredMessages = useMemo(() => {
    const source = contactsQuery.data ?? [];
    const value = query.trim().toLowerCase();

    if (!value) {
      return source;
    }

    return source.filter((item) => {
      const haystack = `${item.name} ${item.email} ${item.subject ?? ""} ${item.message}`.toLowerCase();
      return haystack.includes(value);
    });
  }, [contactsQuery.data, query]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold">Contact Inbox</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Review messages sent from your public contact form.
        </p>
      </header>

      <Input
        id="admin-contacts-search"
        label="Search messages"
        placeholder="Search by name, email, subject, or message"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <section className="overflow-x-auto border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Subject</Th>
              <Th>Message</Th>
              <Th>Date</Th>
            </tr>
          </thead>
          <tbody>
            {filteredMessages.length === 0 ? (
              <tr>
                <td className="border-b border-[var(--color-border)] px-3 py-3 text-[var(--color-muted)]" colSpan={5}>
                  {contactsQuery.isLoading ? "Loading messages..." : "No contact messages found."}
                </td>
              </tr>
            ) : (
              filteredMessages.map((item) => (
                <tr key={item.id ?? `${item.email}-${item.createdAt ?? item.message.slice(0, 16)}`}>
                  <Td className="text-[var(--color-text)]">{item.name}</Td>
                  <Td>
                    <a href={`mailto:${item.email}`} className="text-[var(--color-primary)] hover:underline">
                      {item.email}
                    </a>
                  </Td>
                  <Td>{item.subject || "-"}</Td>
                  <Td>
                    <p className="max-w-xl whitespace-pre-wrap text-sm text-[var(--color-muted)]">{item.message}</p>
                  </Td>
                  <Td>{item.createdAt ? formatDate(item.createdAt) : "-"}</Td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </section>
    </div>
  );
}

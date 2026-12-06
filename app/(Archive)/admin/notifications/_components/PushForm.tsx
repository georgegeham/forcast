"use client";

import { useMemo, useState } from "react";
import { Megaphone, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { pushNotificationAction } from "@/drizzle/actions/Notifications";
import { getInitials } from "@/lib/utils";

type Recipient = { id: string; name: string; email: string; image: string | null };

const PushForm = ({ users }: { users: Recipient[] }) => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? users.filter(
          (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
        )
      : users;
  }, [users, query]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSending(true);
    const formData = new FormData();
    formData.set("title", title);
    formData.set("message", message);
    selected.forEach((id) => formData.append("userIds", id));
    const result = await pushNotificationAction(formData);
    if (result.error) {
      toast.error(result.message);
    } else {
      toast.success(result.message);
      setTitle("");
      setMessage("");
      setSelected(new Set());
    }
    setSending(false);
  };

  const count = selected.size;

  return (
    <div className="p-6 md:p-10 max-w-xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Send Notification</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Push a notification to all actors or pick specific ones
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-stone-300 mb-1 block">
            Title *
          </label>
          <Input
            placeholder="Notification title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium text-stone-300 mb-1 block">
            Message
          </label>
          <Textarea
            placeholder="Optional message body"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
          />
        </div>

        <fieldset>
          <div className="flex items-center justify-between mb-1">
            <legend className="text-sm font-medium text-stone-300">
              Recipients{" "}
              <span className="text-muted-foreground font-normal">
                ({count ? `${count} selected` : "none selected = all actors"})
              </span>
            </legend>
            {count > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
                Clear
              </Button>
            )}
          </div>
          <Input
            placeholder="Search by name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search recipients"
            className="mb-2"
          />
          <ul className="max-h-64 overflow-y-auto rounded-md border divide-y">
            {filtered.length === 0 ? (
              <li className="p-3 text-sm text-muted-foreground">No actors found.</li>
            ) : (
              filtered.map((u) => (
                <li key={u.id}>
                  <label className="flex items-center gap-3 p-2 cursor-pointer hover:bg-muted/50">
                    <input
                      type="checkbox"
                      checked={selected.has(u.id)}
                      onChange={() => toggle(u.id)}
                      className="size-4 accent-primary"
                    />
                    <Avatar className="size-7">
                      {u.image && <AvatarImage src={u.image} alt="" />}
                      <AvatarFallback>{getInitials(u.name)}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0">
                      <span className="block text-sm truncate">{u.name}</span>
                      <span className="block text-xs text-muted-foreground truncate">{u.email}</span>
                    </span>
                  </label>
                </li>
              ))
            )}
          </ul>
        </fieldset>

        <Button type="submit" disabled={!title.trim() || sending} className="gap-2">
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Megaphone className="w-4 h-4" />
          )}
          {sending
            ? "Sending..."
            : count
              ? `Send to ${count} Actor${count === 1 ? "" : "s"}`
              : "Send to All Actors"}
        </Button>
      </form>
    </div>
  );
};

export default PushForm;

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PartyPopper, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createEventAction } from "@/drizzle/actions/Events";
import { renderInvite } from "@/lib/invite-email";

const labelClass = "text-sm font-medium text-stone-300 mb-1 block";

const EventForm = ({ appUrl }: { appUrl: string }) => {
  const router = useRouter();
  const [f, setF] = useState({
    title: "The Dish Party",
    startsAt: "",
    location: "",
    bring: "",
    description: "",
  });
  const [sendInvite, setSendInvite] = useState(true);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.value }));

  const startsAt = f.startsAt ? new Date(f.startsAt) : null; // datetime-local → admin's local time
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startsAt) return;
    if (sendInvite) setConfirmOpen(true);
    else save(startsAt);
  };

  const save = async (startsAt: Date) => {
    setSaving(true);
    const fd = new FormData();
    fd.set("title", f.title);
    fd.set("startsAt", startsAt.toISOString());
    fd.set("location", f.location);
    fd.set("bring", f.bring);
    fd.set("description", f.description);
    fd.set("timeZone", timeZone);
    if (sendInvite) fd.set("sendInvite", "on");
    const res = await createEventAction(fd);
    setSaving(false);
    if (res.error) return toast.error(res.message);
    toast.success(res.message);
    router.push(`/events/${res.id}`);
  };

  return (
    <div className="p-6 md:p-10 max-w-xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <PartyPopper className="w-7 h-7 text-amber-400" /> New Event
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Creates the event page + photo archive, and optionally emails the invitation.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="title">Title *</label>
          <Input id="title" value={f.title} onChange={set("title")} required />
        </div>
        <div>
          <label className={labelClass} htmlFor="startsAt">Date & time *</label>
          <Input id="startsAt" type="datetime-local" value={f.startsAt} onChange={set("startsAt")} required />
        </div>
        <div>
          <label className={labelClass} htmlFor="location">Location</label>
          <Input id="location" placeholder="e.g. Faculty theatre hall" value={f.location} onChange={set("location")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="bring">What to bring</label>
          <Input id="bring" placeholder="e.g. one homemade dish (sweet or savory)" value={f.bring} onChange={set("bring")} />
        </div>
        <div>
          <label className={labelClass} htmlFor="description">Personal note</label>
          <Textarea id="description" rows={4} placeholder="Optional extra words for the invite and event page" value={f.description} onChange={set("description")} />
        </div>

        <label className="flex items-center gap-2 text-sm text-stone-300">
          <input type="checkbox" checked={sendInvite} onChange={(e) => setSendInvite(e.target.checked)} className="accent-amber-400 h-4 w-4" />
          Send invitation email + notification to all actors
        </label>

        <div className="flex gap-2">
          <Button type="button" variant="outline" disabled={!startsAt} onClick={() => setPreview((p) => !p)}>
            {preview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {preview ? "Hide preview" : "Preview email"}
          </Button>
          <Button type="submit" disabled={saving || !startsAt} className="flex-1">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {sendInvite ? "Create & send invites" : "Create event"}
          </Button>
        </div>
      </form>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send invitations?</AlertDialogTitle>
            <AlertDialogDescription>
              This creates the event and emails the invitation to all actors.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => startsAt && save(startsAt)}>
              Create &amp; send
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {preview && startsAt && (
        <iframe
          title="Invitation email preview"
          className="mt-6 w-full h-[1100px] rounded-xl border border-stone-800 bg-white"
          srcDoc={renderInvite({
            ...f,
            startsAt,
            url: `${appUrl}/events/preview`,
            appUrl: appUrl || window.location.origin,
            timeZone,
          })}
        />
      )}
    </div>
  );
};

export default EventForm;

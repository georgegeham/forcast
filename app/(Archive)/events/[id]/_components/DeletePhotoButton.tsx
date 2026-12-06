"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteEventPhotoAction } from "@/drizzle/actions/Events";

export default function DeletePhotoButton({ photoId }: { photoId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const onDelete = () =>
    start(async () => {
      const res = await deleteEventPhotoAction(photoId);
      if (res.error) toast.error(res.message);
      else router.refresh();
    });

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
    <button
      type="button"
      disabled={pending}
      aria-label="Delete photo"
      className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white opacity-100 md:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity hover:bg-red-600"
    >
      {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
    </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this photo?</AlertDialogTitle>
          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onDelete}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

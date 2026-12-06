"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, ImagePlus, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addEventPhotosAction } from "@/drizzle/actions/Events";

export default function EventPhotoUploader({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [loading, setLoading] = useState(false);

  function addFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    setFiles((prev) => [...prev, ...picked.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    e.target.value = "";
  }

  function remove(i: number) {
    setFiles((prev) => {
      URL.revokeObjectURL(prev[i].url);
      return prev.filter((_, j) => j !== i);
    });
  }

  async function upload() {
    setLoading(true);
    const fd = new FormData();
    files.forEach((f) => fd.append("images", f.file));
    const res = await addEventPhotosAction(eventId, fd);
    setLoading(false);
    if (res.error) return toast.error(res.message);
    toast.success(res.message);
    files.forEach((f) => URL.revokeObjectURL(f.url));
    setFiles([]);
    router.refresh();
  }

  const pickerClass =
    "flex flex-1 items-center justify-center gap-2 h-20 rounded-xl border-2 border-dashed border-stone-700 hover:border-amber-400/60 text-stone-400 hover:text-stone-200 cursor-pointer transition-colors text-sm";

  return (
    <div className="space-y-4 rounded-2xl border border-stone-800 bg-stone-950 p-4">
      <div className="flex gap-3">
        <label className={pickerClass}>
          <Camera className="w-5 h-5" /> Take photo
          {/* capture opens the camera directly on phones; desktops fall back to a file picker */}
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={addFiles} />
        </label>
        <label className={pickerClass}>
          <ImagePlus className="w-5 h-5" /> Upload photos
          <input type="file" accept="image/*" multiple className="sr-only" onChange={addFiles} />
        </label>
      </div>

      {files.length > 0 && (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {files.map((f, i) => (
              <div key={f.url} className="relative aspect-square overflow-hidden rounded-lg">
                {/* eslint-disable-next-line @next/next/no-img-element -- blob preview */}
                <img src={f.url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label="Remove photo"
                  className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <Button onClick={upload} disabled={loading} className="w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {loading ? "Uploading…" : `Add ${files.length} photo${files.length === 1 ? "" : "s"} to the archive`}
          </Button>
        </>
      )}
    </div>
  );
}

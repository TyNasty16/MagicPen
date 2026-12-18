import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { deleteMealPhoto, getMealPhoto, saveMealPhoto } from '../db/db';
import { resizeToJpeg } from '../lib/image';
import { useOverlay } from '../lib/useOverlay';

export const MEAL_PHOTO_EDGE = 720;
export const MEAL_PHOTO_NOTE = 'Meal photos stay on this phone only. They’re never in the backup. Steady keeps your newest 60 and removes older ones. The phone can also clear them if it runs low on space.';

const useBlobUrl = (blob?: Blob) => {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blob) return setUrl(undefined);
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
};

/** Saves a picked photo for a plate, resized on the phone (720 px, JPEG 0.7). Returns false if it couldn't be read. */
async function savePicked(plateKey: string, file: File): Promise<boolean> {
  try {
    await saveMealPhoto(plateKey, await resizeToJpeg(file, 0.7, MEAL_PHOTO_EDGE));
    return true;
  } catch {
    return false;
  }
}

/** On a meal in Eaten today (workflow 68): "+ photo", or the photo's thumbnail, which opens it. */
export default function MealPhoto({ plateKey, label, onAdded }: { plateKey: string; label: string; onAdded: () => void }) {
  const photo = useLiveQuery(() => getMealPhoto(plateKey), [plateKey]);
  const url = useBlobUrl(photo?.blob);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const pick = async (f?: File) => {
    if (!f) return;
    const ok = await savePicked(plateKey, f);
    setFailed(!ok);
    if (ok) onAdded();
  };
  return (
    <>
      {url ? (
        <button type="button" onClick={() => setOpen(true)} aria-label={`Open photo of ${label}`} className="size-11 flex-none overflow-hidden border border-[#cbbfb0]">
          <img src={url} alt="" className="size-full object-cover" />
        </button>
      ) : (
        <label className="flex min-h-11 flex-none cursor-pointer items-center px-1 focus-within:outline-2 focus-within:outline-pen">
          <span className="border-[1.5px] border-dashed border-pen px-2 text-[15px] font-normal">+ photo</span>
          <input type="file" accept="image/*" className="sr-only" aria-label={`Add a photo of ${label}`} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      )}
      {failed && <span role="alert" className="text-sm font-normal text-danger">Couldn’t use that photo.</span>}
      {open && url && <Viewer url={url} label={label} onReplace={pick} onRemove={() => { setOpen(false); void deleteMealPhoto(plateKey); }} onClose={() => setOpen(false)} />}
    </>
  );
}

function Viewer({ url, label, onReplace, onRemove, onClose }: { url: string; label: string; onReplace: (f?: File) => void; onRemove: () => void; onClose: () => void }) {
  useOverlay(onClose);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#1a1411] text-white" role="dialog" aria-modal="true" aria-label={`Photo, ${label}`}>
      <header className="flex items-center justify-between gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 text-sm font-semibold">
        <button ref={closeRef} type="button" onClick={onClose} className="min-h-11 px-1">Close</button>
        <p className="font-normal">{label}</p>
        <span className="flex items-center gap-3">
          <label className="flex min-h-11 cursor-pointer items-center px-1 focus-within:outline-2 focus-within:outline-white">
            Replace
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { onReplace(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <button type="button" onClick={() => { if (window.confirm('Remove this photo? The meal stays.')) onRemove(); }} className="min-h-11 px-1 text-[#f3b3a3]">Remove</button>
        </span>
      </header>
      <div className="flex flex-1 items-center justify-center overflow-hidden p-3">
        <img src={url} alt={`Photo of ${label}`} className="max-h-full max-w-full rounded-2xl object-contain" />
      </div>
    </div>
  );
}

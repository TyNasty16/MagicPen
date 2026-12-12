import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import BottomSheet from './BottomSheet';
import { CameraIcon } from './icons';
import { Button, Card, Field, inputClass } from './ui';
import { deleteWeight, getPhoto, saveWeighIn, type Profile, type WeightEntry } from '../db/db';
import { dayKey } from '../lib/dates';
import { resizeToJpeg } from '../lib/image';
import { displayWeight, weightToKg, weightUnit } from '../lib/units';

type PhotoChange = { kind: 'keep' } | { kind: 'new'; blob: Blob } | { kind: 'remove' };

/**
 * Log or edit a weigh-in. On Body it is a card in place of the page; on Home it slides up over the page
 * as a sheet, like Food's "+ log food" (workflow 55).
 */
export default function WeightForm({ initial, profile, focusPhoto, onDone, sheet = false }: { initial?: WeightEntry; profile: Profile; focusPhoto: boolean; onDone: () => void; sheet?: boolean }) {
  const u = profile.units;
  const [date, setDate] = useState(initial?.date ?? dayKey(new Date()));
  const [text, setText] = useState(initial ? String(displayWeight(initial.weightKg, u)) : '');
  const [error, setError] = useState<string>();
  const existing = useLiveQuery(async () => (initial?.id ? await getPhoto(initial.id) : undefined), [initial?.id]);
  const [photo, setPhotoChange] = useState<PhotoChange>({ kind: 'keep' });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusPhoto) photoBtnRef.current?.focus();
  }, [focusPhoto]);

  const previewBlob = photo.kind === 'new' ? photo.blob : photo.kind === 'keep' ? existing?.blob : undefined;
  const [previewUrl, setPreviewUrl] = useState<string>();
  useEffect(() => {
    if (!previewBlob) return setPreviewUrl(undefined);
    const url = URL.createObjectURL(previewBlob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [previewBlob]);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      setPhotoChange({ kind: 'new', blob: await resizeToJpeg(file) });
      setError(undefined);
    } catch {
      setError('That photo could not be used. Try another one.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const save = async () => {
    const weightKg = weightToKg(text, u);
    if (!date) return setError('Choose a date.');
    if (weightKg === undefined || weightKg < 35 || weightKg > 350) return setError(`Enter a weight between ${u === 'imperial' ? '77 and 770 lb' : '35 and 350 kg'}.`);
    // Keep the stored value when the displayed number was not changed (avoids rounding drift).
    const unchanged = initial && text === String(displayWeight(initial.weightKg, u));
    try {
      await saveWeighIn({ ...(initial?.id ? { id: initial.id } : {}), date, weightKg: unchanged ? initial.weightKg : weightKg }, photo);
      onDone();
    } catch {
      setError('Could not save — your phone may be low on storage. Nothing was changed.');
    }
  };

  const remove = async () => {
    if (initial?.id && window.confirm('Delete this weigh-in (and its photo, if any)?')) {
      await deleteWeight(initial.id);
      onDone();
    }
  };

  const title = initial ? 'Edit weigh-in' : 'Log weight';
  const fields = (
    <div className="space-y-4">
      <Field label="Date" htmlFor="wdate">
        <input id="wdate" type="date" className={inputClass} value={date} max={dayKey(new Date())} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label={`Weight (${weightUnit(u)})`} htmlFor="wvalue">
        <input id="wvalue" className={inputClass} inputMode="decimal" autoFocus={!focusPhoto} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <div>
        <p className="mb-1 text-sm font-medium">Progress photo <span className="font-normal text-muted">(optional)</span></p>
        <input ref={fileRef} id="wphoto" type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        {previewUrl ? (
          <div className="flex items-center gap-3">
            <img src={previewUrl} alt="Selected progress photo" className="size-20 rounded-xl object-cover" />
            <div className="flex flex-col">
              <button type="button" className="min-h-11 text-left text-sm font-semibold text-accent" onClick={() => fileRef.current?.click()}>Replace photo</button>
              <button type="button" className="min-h-11 text-left text-sm font-semibold text-danger" onClick={() => setPhotoChange({ kind: 'remove' })}>Remove photo</button>
            </div>
          </div>
        ) : (
          <button
            ref={photoBtnRef}
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className={`flex min-h-12 w-full items-center justify-center gap-2 border-[1.5px] border-dashed text-lg ${focusPhoto ? 'border-ink-blue bg-tape-blue/30' : 'border-pen'}`}
          >
            <CameraIcon width={20} height={20} /> {busy ? 'Preparing photo…' : 'Add a photo'}
          </button>
        )}
        <p className="mt-1 text-xs text-muted">Photos stay on this device.</p>
      </div>
      {error && !sheet && <p role="alert" className="text-sm text-danger">{error}</p>}
      {!sheet && (
        <div className="flex gap-2">
          <Button className="flex-1" disabled={busy} onClick={save}>Save</Button>
          <Button variant="quiet" onClick={onDone}>Cancel</Button>
        </div>
      )}
      {initial && <button type="button" onClick={remove} className="min-h-11 w-full text-sm font-medium text-danger">Delete weigh-in</button>}
    </div>
  );

  if (sheet) {
    return (
      <BottomSheet title={title} onClose={onDone} footer={<>
        {/* Shown beside Save, so it is never scrolled out of view. */}
        {error && <p role="alert" className="mb-2 text-sm text-danger">{error}</p>}
        <Button className="w-full" disabled={busy} onClick={save}>Save</Button>
      </>}>
        {fields}
      </BottomSheet>
    );
  }
  return <Card title={title}>{fields}</Card>;
}

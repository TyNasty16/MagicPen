/**
 * Nutrition-label reader, the photo half (workflow 66): reads the text of a label photo on this phone with Tesseract.js
 * (Apache 2.0), from files Steady serves itself (public/tesseract/, never a CDN). Loaded only when "Label" is first used:
 * the code chunk, worker, engine (about 1.5 MB compressed) and English model (about 2 MB) are not precached; the service
 * worker keeps them once fetched, so later reads work offline. The photo is downscaled in memory, read, and never sent or stored.
 */
import { parseLabel, type LabelRead } from './labelParser';

// The folder carries the Tesseract version, so a later upgrade never mixes old cached files with new code.
const BASE = `${import.meta.env.BASE_URL}tesseract/v7/`;
/** Longest side the photo is scaled to before reading: sharp enough for label text, light on memory. */
const MAX_SIDE = 2000;

export type ReadStatus = 'loading' | 'reading';

async function downscale(file: Blob): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c;
}

/** Reads a label photo; returns the parsed numbers, or null if nothing usable came out. Throws only if the reader could not load. */
export async function readLabel(file: Blob, onStatus?: (s: ReadStatus) => void, signal?: AbortSignal): Promise<LabelRead | null> {
  onStatus?.('loading');
  const [{ createWorker, OEM }, image] = await Promise.all([import('tesseract.js'), downscale(file)]);
  const worker = await createWorker('eng', OEM.LSTM_ONLY, {
    workerPath: `${BASE}worker.min.js`,
    corePath: `${BASE}core`,
    langPath: `${BASE}lang`,
    workerBlobURL: false, // a same-site worker file, so the browser safety rule (worker-src 'self') needs no change
  });
  // A new photo, a closed sheet or a search pick stops this read: the worker (and its memory) goes at once.
  const stop = () => void worker.terminate();
  if (signal?.aborted) { stop(); return null; }
  signal?.addEventListener('abort', stop, { once: true });
  try {
    onStatus?.('reading');
    const { data } = await worker.recognize(image);
    const read = parseLabel(data.text);
    return Object.keys(read.values).length > 0 ? read : null;
  } finally {
    signal?.removeEventListener('abort', stop);
    if (!signal?.aborted) await worker.terminate();
  }
}

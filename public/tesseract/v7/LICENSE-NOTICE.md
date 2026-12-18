# Label reader files (workflow 66)

Served by Steady itself so a label photo is read on the phone; nothing here calls any other site.

- `worker.min.js`: Tesseract.js 7.0.0 (https://github.com/naptha/tesseract.js), Apache License 2.0.
- `core/tesseract-core-*-lstm.wasm.js`: tesseract.js-core 7.0.0 (Tesseract OCR compiled to WebAssembly), Apache License 2.0. The phone downloads one of the three, whichever its browser supports.
- `lang/eng.traineddata.gz`: English model from tesseract-ocr/tessdata_fast (https://github.com/tesseract-ocr/tessdata_fast), Apache License 2.0, gzipped.

Apache License 2.0: https://www.apache.org/licenses/LICENSE-2.0
To update: copy the same files from the new npm packages into a new version folder (e.g. `v8/`) and change `BASE` in `src/lib/labelReader.ts`.

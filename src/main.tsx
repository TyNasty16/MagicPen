import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { askToKeepData } from './lib/homeScreenTip';
import { FRAMED_LINK, FRAMED_NOTE, isFramed } from './lib/frameGuard';
// Handwriting fonts for the journal look (workflow 27), stored in the app: nothing is fetched from Google (SIL OFL).
import '@fontsource/caveat/latin-500.css';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/kalam/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import './index.css';

// The imports above run before this check, so they must stay free of side effects (no opening the database at import).
const root = document.getElementById('root')!;
if (isFramed(window)) {
  // Inside another site's page (workflow 51): show none of the app or its data, only a note and a link out.
  const note = document.createElement('p');
  note.className = 'mx-auto max-w-sm p-6 text-center text-lg text-pen';
  note.textContent = `${FRAMED_NOTE} `;
  const link = document.createElement('a');
  link.href = window.location.origin + window.location.pathname; // no query or hash carried into the new tab
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'text-ink-blue underline';
  link.textContent = FRAMED_LINK;
  note.append(link);
  root.replaceChildren(note);
} else {
  registerSW({ immediate: true });
  askToKeepData();
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { askToKeepData } from './lib/homeScreenTip';
// Handwriting fonts for the journal look (workflow 27), stored in the app: nothing is fetched from Google (SIL OFL).
import '@fontsource/caveat/latin-500.css';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/kalam/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import './index.css';

registerSW({ immediate: true });
askToKeepData();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

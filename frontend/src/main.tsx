import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

import "./i18n/config";

import "simplebar-react/dist/simplebar.min.css";

import "./styles/index.css";
import "./styles/global.scss";
// Auto-reload if dynamic chunks fail to load after a new deployment
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

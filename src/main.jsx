import { playGlassTap } from './services/sound';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)


document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) playGlassTap();
}, { passive: true });

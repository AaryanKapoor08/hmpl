import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/martian-mono/400.css'
import '@fontsource/martian-mono/500.css'
import './index.css'
import App from './App.tsx'

// Dev review: ?motion plays every animation even when the OS asks for reduced motion.
if (import.meta.env.DEV && new URLSearchParams(location.search).has('motion')) {
  const mm = window.matchMedia.bind(window)
  window.matchMedia = (q: string) => mm(q.includes('prefers-reduced-motion') ? 'not all' : q)
  document.documentElement.classList.add('force-motion')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

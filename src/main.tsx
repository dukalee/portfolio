import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './os/os.css'
import './os/viewers.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

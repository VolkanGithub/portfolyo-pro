import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

/**
 * [CTO NOTU]: Theatre.js ve Studio bağımlılıkları tamamen kaldırıldı. [cite: 2026-01-03]
 * Artık render döngüsünü bozan veya harici eklenti (extension) bekleyen bir yapı yok. [cite: 2025-12-16]
 */

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
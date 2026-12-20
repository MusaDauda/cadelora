import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/react'
import App from './App'
import { ConfirmProvider, ToastProvider } from './components/ui'
import './styles.css'

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined
try {
  const storedTheme = window.localStorage.getItem('cadelora-theme')
  document.documentElement.dataset.theme = storedTheme === 'light' ? 'light' : 'dark'
} catch {
  document.documentElement.dataset.theme = 'dark'
}

function Root() {
  if (!key) {
    return (
      <div className="auth-screen">
        <div className="auth-brand"><img className="brand-mark" src="/favicon.svg" alt="" /><span className="brand-word">Cadelora</span></div>
        <div className="card pad">
          <h1>Console is not configured</h1>
          <p className="muted">Set <code className="code-inline">VITE_CLERK_PUBLISHABLE_KEY</code> to enable sign-in.</p>
        </div>
      </div>
    )
  }
  return (
    <ClerkProvider publishableKey={key}>
      <BrowserRouter>
        <ConfirmProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </ConfirmProvider>
      </BrowserRouter>
    </ClerkProvider>
  )
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><Root /></React.StrictMode>)

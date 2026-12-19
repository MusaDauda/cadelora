import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/react'
import App from './App'
import { ConfirmProvider, ToastProvider } from './components/ui'
import './styles.css'

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined
const storedTheme = window.localStorage.getItem('cadelora-theme')
document.documentElement.dataset.theme = storedTheme === 'light' ? 'light' : 'dark'

function Root() {
  if (!key) {
    return (
      <div style={{ padding: 40, color: '#FAFAFA' }}>
        <h1>Cadelora</h1>
        <p>Set <code>VITE_CLERK_PUBLISHABLE_KEY</code> to enable Clerk authentication.</p>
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

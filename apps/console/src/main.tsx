import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/clerk-react'
import App from './App'
import './styles.css'

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined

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
      <BrowserRouter><App /></BrowserRouter>
    </ClerkProvider>
  )
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><Root /></React.StrictMode>)

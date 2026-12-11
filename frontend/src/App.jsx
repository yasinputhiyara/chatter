import './App.css'
import { useEffect, useRef } from 'react'
import { Show, SignInButton, SignUpButton, UserButton, useAuth } from '@clerk/react'

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:5000' : '')

function App() {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth()
  const syncedUserIdRef = useRef(null)

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn || !userId) {
      syncedUserIdRef.current = null
      return
    }
    if (syncedUserIdRef.current === userId) return

    let cancelled = false
    const controller = new AbortController()

    async function syncUser() {
      try {
        const token = await getToken()
        if (!token || cancelled) return

        const res = await fetch(`${API_URL}/api/auth/sync`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        })

        if (!res.ok) {
          throw new Error(`Sync failed with status ${res.status}`)
        }

        if (!cancelled) {
          syncedUserIdRef.current = userId
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Failed to sync user to database:', error)
        }
      }
    }

    syncUser()

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [isLoaded, isSignedIn, userId, getToken])

  return (
    <div>
      <h1>My App</h1>
      <header>
        <Show when="signed-out">
          <SignInButton mode='modal' />
          <SignUpButton mode='modal' />
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>
    </div>
  )
}

export default App

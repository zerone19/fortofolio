import { describeError } from '../lib/db-errors'
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})
export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(undefined)
  const [verified, setVerified] = useState(null)
  const [accessError, setAccessError] = useState('')

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_, next) => setSession(next)
    )
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) {
      setVerified(null)
      return
    }
    let active = true
    async function check() {
      const { data, error } = await supabase.rpc('is_portfolio_admin')
        .abortSignal(AbortSignal.timeout(10000))
      if (!active) return
      if (error || data !== true) {
        setAccessError(error ? describeError(error) : 'This account has no admin access.')
        setSession(null)
        await supabase.auth.signOut({ scope: 'local' })
        return
      }
      setAccessError('')
      setVerified(session.user.id)
    }
    check()
    return () => { active = false }
  }, [session])

  const signIn = async (email, password) => {
    setAccessError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  const user = session && verified === session.user.id ? session.user : null
  const loading = session === undefined || Boolean(session && !user)
  return (
    <AuthContext.Provider value={{ user, loading, accessError, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

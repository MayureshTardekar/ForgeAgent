import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

function App() {
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
        <h1 className="text-2xl font-bold mb-4 text-blue-600">AgentForge</h1>
        <p className="text-gray-600 mb-6">
          Backend is ready. Frontend is connected.
        </p>
        
        <div className="p-4 bg-slate-50 rounded border">
          <h2 className="font-semibold text-sm text-gray-500 uppercase mb-2">Supabase Status</h2>
          {session ? (
            <div className="text-green-600 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              Logged In as {session.user.email}
            </div>
          ) : (
            <div className="text-orange-500 flex items-center gap-2">
              <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
              Not Logged In (Auth Service Active)
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App

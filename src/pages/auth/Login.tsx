import React, { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/src/components/ui/button'
import { Card, CardContent, CardHeader } from '@/src/components/ui/card'
import { Input } from '@/src/components/ui/input'
import { supabase } from '@/src/supabaseClient'
import { Zap } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [showAdminPrompt, setShowAdminPrompt] = useState(false)
  const [adminPassword, setAdminPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) {
          if (error.message.toLowerCase().includes('rate limit')) {
            throw new Error('Email rate limit exceeded. Please wait a moment, or disable "Confirm Email" in your Supabase Auth settings to allow unlimited testing.')
          }
          throw error
        }
        
        import('@/src/lib/store').then(m => m.store.addEmployee(email));
        navigate('/employee') 
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        
        import('@/src/lib/store').then(m => m.store.addEmployee(email));
        navigate('/employee') 
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-0 shadow-lg sm:border sm:border-slate-200">
        <CardHeader className="text-center space-y-4 pb-2">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Zap className="w-8 h-8 text-white fill-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sofiyan CRM</h1>
            <p className="text-sm text-slate-500 mt-1">
              {isSignUp ? 'Create an account' : 'Sign in to your account'}
            </p>
          </div>
          
          {error && (
            <p className="text-sm text-red-500 font-medium pt-2">{error}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input 
                id="email" 
                type="email" 
                placeholder="name@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 bg-slate-50/50"
              />
            </div>
            <div className="space-y-2">
              <Input 
                id="password" 
                type="password"
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 bg-slate-50/50"
              />
            </div>

            <Button 
              type="submit"
              className="w-full h-12 text-base font-semibold bg-blue-600 hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Sign In')}
            </Button>
            
            <div className="text-center text-sm text-slate-500 mt-4">
              {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
              <button 
                type="button"
                className="text-blue-600 font-medium hover:underline"
                onClick={() => {
                  setIsSignUp(!isSignUp)
                  setError(null)
                }}
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </div>
          </form>

          <div className="pt-6 border-t border-slate-100 flex flex-col gap-2 mt-6">
            <p className="text-xs text-center text-slate-400 mb-2 uppercase tracking-wider font-semibold">Admin Access</p>
            {!showAdminPrompt ? (
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                className="w-full text-xs" 
                onClick={() => {
                  setError(null)
                  setShowAdminPrompt(true)
                }}
              >
                Admin Dashboard
              </Button>
            ) : (
              <div className="flex gap-2">
                <Input 
                  type="password"
                  placeholder="Admin Password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="h-8 text-xs"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (adminPassword === 'ta7867@#') {
                        navigate('/admin');
                      } else {
                        setError('Incorrect admin password');
                        setShowAdminPrompt(false);
                        setAdminPassword('');
                      }
                    }
                  }}
                />
                <Button 
                  type="button"
                  size="sm"
                  className="h-8 text-xs shrink-0"
                  onClick={() => {
                    if (adminPassword === 'ta7867@#') {
                      navigate('/admin');
                    } else {
                      setError('Incorrect admin password');
                      setShowAdminPrompt(false);
                      setAdminPassword('');
                    }
                  }}
                >
                  Enter
                </Button>
                <Button 
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs shrink-0"
                  onClick={() => {
                    setShowAdminPrompt(false);
                    setAdminPassword('');
                    setError(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

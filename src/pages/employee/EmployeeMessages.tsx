import React, { useState, useEffect } from 'react'
import { store, Message } from '@/src/lib/store'
import { Send, Radio } from 'lucide-react'
import { supabase } from '@/src/supabaseClient'

export default function EmployeeMessages() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const email = user?.email || 'emp1@test.com'
    setUserEmail(email)
    
    setMessages(await store.getMessages())
  }

  useEffect(() => {
    loadData()
    const handleUpdate = () => loadData()
    window.addEventListener('store_update', handleUpdate)
    return () => window.removeEventListener('store_update', handleUpdate)
  }, [])

  useEffect(() => {
    if (userEmail) {
      store.markMessagesAsRead(userEmail, 'admin')
      store.markMessagesAsRead('broadcast', 'admin') // Although broadcast might not need 'isRead' per user right now
    }
  }, [userEmail, messages])

  const currentMessages = messages.filter(
    m => (m.senderId === userEmail && m.receiverId === 'admin') ||
         (m.senderId === 'admin' && (m.receiverId === userEmail || m.receiverId === 'broadcast'))
  ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !userEmail) return
    await store.sendMessage(userEmail, 'admin', input)
    setInput('')
  }

  return (
    <div className="flex h-full border border-slate-200 rounded-xl overflow-hidden bg-white max-w-4xl mx-auto w-full">
      <div className="flex-1 flex flex-col bg-white">
        <div className="p-4 border-b border-slate-200 flex items-center bg-white shadow-sm z-10">
          <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold mr-3">
            S
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Support (Admin)</h3>
            <p className="text-xs text-emerald-500 font-medium">Online</p>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {currentMessages.length === 0 && (
            <div className="h-full flex items-center justify-center text-slate-400 text-sm">
              No messages yet. Send a message to start chatting with Support.
            </div>
          )}
          {currentMessages.map(msg => {
            const isMe = msg.senderId === userEmail
            const isBroadcast = msg.receiverId === 'broadcast'
            
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] rounded-xl px-4 py-2 text-sm ${isMe ? 'bg-blue-600 text-white rounded-br-none' : isBroadcast ? 'bg-purple-100 border border-purple-200 text-purple-900 rounded-bl-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'}`}>
                  {isBroadcast && (
                    <div className="flex items-center text-[10px] font-bold text-purple-600 mb-1 uppercase tracking-wider">
                      <Radio className="w-3 h-3 mr-1" /> Broadcast
                    </div>
                  )}
                  {msg.content}
                  <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-200' : isBroadcast ? 'text-purple-400' : 'text-slate-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-200 flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            className="flex-1 border border-slate-200 rounded-full px-4 py-2 text-sm focus:outline-blue-500"
            placeholder="Type your message..."
          />
          <button 
            type="submit" 
            disabled={!input.trim()}
            className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white disabled:opacity-50 hover:bg-blue-700 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  )
}

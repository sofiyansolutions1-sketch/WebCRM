import React, { useState, useEffect } from 'react'
import { store, Message, Employee } from '@/src/lib/store'
import { Send, Radio } from 'lucide-react'

export default function AdminMessages() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedEmp, setSelectedEmp] = useState<string | null>(null)
  const [input, setInput] = useState('')

  const loadData = async () => {
    setEmployees(await store.getEmployees())
    setMessages(await store.getMessages())
  }

  useEffect(() => {
    loadData()
    const handleUpdate = () => loadData()
    window.addEventListener('store_update', handleUpdate)
    return () => window.removeEventListener('store_update', handleUpdate)
  }, [])

  useEffect(() => {
    if (selectedEmp && selectedEmp !== 'broadcast') {
      store.markMessagesAsRead('admin', selectedEmp)
    }
  }, [selectedEmp, messages])

  const currentMessages = messages.filter(
    m => (m.senderId === 'admin' && m.receiverId === selectedEmp) ||
         (m.senderId === selectedEmp && m.receiverId === 'admin')
  ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !selectedEmp) return
    await store.sendMessage('admin', selectedEmp, input)
    setInput('')
  }

  return (
    <div className="flex h-full border border-slate-200 rounded-xl overflow-hidden bg-white">
      {/* Sidebar - Employees List */}
      <div className="w-1/3 border-r border-slate-200 bg-slate-50 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-800">Chats</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div 
            onClick={() => setSelectedEmp('broadcast')}
            className={`p-4 border-b border-slate-100 cursor-pointer flex items-center justify-between transition-colors ${selectedEmp === 'broadcast' ? 'bg-purple-50 border-l-4 border-l-purple-600' : 'hover:bg-white border-l-4 border-l-transparent'}`}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-sm">Broadcast to All</p>
                <p className="text-xs text-slate-500">Send to all employees</p>
              </div>
            </div>
          </div>
          {employees.map(emp => {
            const unreadCount = messages.filter(m => m.receiverId === 'admin' && m.senderId === emp.email && !m.isRead).length;
            return (
              <div 
                key={emp.email}
                onClick={() => setSelectedEmp(emp.email)}
                className={`p-4 border-b border-slate-100 cursor-pointer flex items-center justify-between transition-colors ${selectedEmp === emp.email ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-white border-l-4 border-l-transparent'}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    {emp.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{emp.name}</p>
                    <p className="text-xs text-slate-500">{emp.email}</p>
                  </div>
                </div>
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-5 text-center">
                    {unreadCount}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="w-2/3 flex flex-col bg-white">
        {selectedEmp ? (
          <>
            <div className="p-4 border-b border-slate-200 flex items-center bg-white shadow-sm z-10">
              {selectedEmp === 'broadcast' ? (
                <>
                  <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold mr-3">
                    <Radio className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Broadcast</h3>
                    <p className="text-xs text-purple-500 font-medium">All Employees</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold mr-3">
                    {employees.find(e => e.email === selectedEmp)?.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{employees.find(e => e.email === selectedEmp)?.name}</h3>
                    <p className="text-xs text-slate-500">{selectedEmp}</p>
                  </div>
                </>
              )}
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {currentMessages.length === 0 && (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  {selectedEmp === 'broadcast' ? 'Send a message to broadcast to all employees.' : 'No messages yet. Send a message to start the conversation.'}
                </div>
              )}
              {currentMessages.map(msg => {
                const isAdmin = msg.senderId === 'admin'
                return (
                  <div key={msg.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-xl px-4 py-2 text-sm ${isAdmin ? selectedEmp === 'broadcast' ? 'bg-purple-600 text-white rounded-br-none' : 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'}`}>
                      {msg.content}
                      <p className={`text-[10px] mt-1 text-right ${isAdmin ? (selectedEmp === 'broadcast' ? 'text-purple-200' : 'text-blue-200') : 'text-slate-400'}`}>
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
                placeholder={selectedEmp === 'broadcast' ? "Type broadcast message..." : "Type your message..."}
              />
              <button 
                type="submit" 
                disabled={!input.trim()}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-white disabled:opacity-50 transition-colors ${selectedEmp === 'broadcast' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-300">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
              </div>
              <h3 className="text-lg font-medium text-slate-600">Select an employee</h3>
              <p className="text-sm text-slate-400 mt-1">Choose a chat from the left sidebar to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

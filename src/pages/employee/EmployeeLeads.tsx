import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card'
import { Phone, Users, CheckCircle, Clock, Save, X, Filter } from 'lucide-react'
import { Button } from '@/src/components/ui/button'
import { supabase } from '@/src/supabaseClient'
import { store, Lead } from '@/src/lib/store'

type FilterType = 'all' | 'new' | 'interested' | 'not_interested' | 'follow_up' | 'not_responsive'

export default function EmployeeLeads() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [myLeads, setMyLeads] = useState<Lead[]>([])
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [filter, setFilter] = useState<FilterType>('all')
  
  // CRM Form State
  const [wasContacted, setWasContacted] = useState<boolean | null>(null)
  const [statusSelection, setStatusSelection] = useState<Lead['status']>('new')
  const [notes, setNotes] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerContact, setCustomerContact] = useState('')
  const [businessType, setBusinessType] = useState('')
  const [serviceRequired, setServiceRequired] = useState('')
  const [budget, setBudget] = useState('')
  const [timeline, setTimeline] = useState('')
  const [businessAddress, setBusinessAddress] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')
  const [followUpTime, setFollowUpTime] = useState('09:00 AM')

  const TIME_SLOTS = [
    '09:00 AM', '10:00 AM', '11:00 AM',
    '12:00 PM', '01:00 PM', '02:00 PM',
    '03:00 PM', '04:00 PM', '05:00 PM',
    '06:00 PM', '07:00 PM', '08:00 PM',
    '09:00 PM', '10:00 PM'
  ];

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const email = user?.email || 'emp1@test.com'
    setUserEmail(email)
    
    const allLeads = await store.getLeads()
    setMyLeads(allLeads.filter(l => l.assignedTo === email))
  }

  useEffect(() => {
    loadData()
    const handleUpdate = () => loadData()
    window.addEventListener('store_update', handleUpdate)
    return () => window.removeEventListener('store_update', handleUpdate)
  }, [])

  const handleCallAndOpenCRM = async (lead: Lead) => {
    // Simulate making the call
    window.location.href = `tel:${lead.phone}`;
    
    // Open CRM modal
    openCRM(lead)
  }

  const openCRM = (lead: Lead) => {
    setSelectedLead(lead)
    setStatusSelection(lead.status)
    if (lead.status === 'not_responsive') setWasContacted(false)
    else if (lead.status === 'new') setWasContacted(null)
    else setWasContacted(true)
    
    setNotes(lead.notes || '')
    setCustomerName(lead.customerName || '')
    setCustomerContact(lead.customerContact || lead.phone || '')
    setBusinessType(lead.businessType || '')
    setServiceRequired(lead.serviceRequired || '')
    setBudget(lead.budget || '')
    setTimeline(lead.timeline || '')
    setBusinessAddress(lead.businessAddress || '')
    
    if (lead.followUpDate) {
      const parts = lead.followUpDate.split(' ');
      if (parts.length >= 3) {
        setFollowUpDate(parts[0]);
        setFollowUpTime(`${parts[1]} ${parts[2]}`);
      } else {
        try {
          const d = new Date(lead.followUpDate);
          if (!isNaN(d.getTime())) {
            setFollowUpDate(lead.followUpDate.split('T')[0]);
            let h = d.getHours();
            const ampm = h >= 12 ? 'PM' : 'AM';
            h = h % 12;
            h = h ? h : 12;
            setFollowUpTime(`${h.toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')} ${ampm}`);
          } else {
            setFollowUpDate(lead.followUpDate);
          }
        } catch (e) {
          setFollowUpDate(lead.followUpDate);
        }
      }
    } else {
      setFollowUpDate('');
      setFollowUpTime('09:00 AM');
    }
  }

  const saveCRM = async () => {
    if (!selectedLead) return
    
    let finalStatus = statusSelection;
    if (wasContacted === false) finalStatus = 'not_responsive';
    else if (wasContacted === true && finalStatus === 'new') finalStatus = 'follow_up'; // default if not selected

    const isInterested = finalStatus === 'interested' || finalStatus === 'converted' || finalStatus === 'converted_approved';
    const finalFollowUpDate = finalStatus === 'follow_up' && followUpDate ? `${followUpDate} ${followUpTime}` : '';

    await store.updateLead(selectedLead.id, {
      status: finalStatus,
      notes,
      customerName: isInterested ? customerName : '',
      customerContact: isInterested ? customerContact : '',
      businessType: isInterested ? businessType : '',
      serviceRequired: isInterested ? serviceRequired : '',
      budget: isInterested ? budget : '',
      timeline: isInterested ? timeline : '',
      businessAddress: isInterested ? businessAddress : '',
      followUpDate: finalFollowUpDate,
    })

    setSelectedLead(null)
  }

  const today = new Date().toISOString().split('T')[0];

  const getFilteredLeads = () => {
    switch (filter) {
      case 'all': return myLeads.filter(l => l.status === 'not_responsive' || (l.status === 'new' && !l.createdAt.startsWith(today)))
      case 'new': return myLeads.filter(l => l.status === 'new' && l.createdAt.startsWith(today))
      default: return myLeads.filter(l => l.status === filter)
    }
  }

  const filteredLeads = getFilteredLeads();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-amber-100 text-amber-700'
      case 'interested': return 'bg-emerald-100 text-emerald-700'
      case 'not_interested': return 'bg-red-100 text-red-700'
      case 'follow_up': return 'bg-blue-100 text-blue-700'
      case 'not_responsive': return 'bg-slate-200 text-slate-700'
      default: return 'bg-slate-100 text-slate-500'
    }
  }

  return (
    <div className="flex-1 overflow-y-auto flex flex-col space-y-6 relative h-full">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Lead Management</h2>
          <p className="text-sm text-slate-500">Track and update your assigned leads</p>
        </div>
      </div>

      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex space-x-2 overflow-x-auto">
        <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
          All Contacts ({myLeads.filter(l => l.status === 'not_responsive' || (l.status === 'new' && !l.createdAt.startsWith(today))).length})
        </button>
        <button onClick={() => setFilter('new')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === 'new' ? 'bg-amber-100 text-amber-800' : 'text-slate-600 hover:bg-slate-100'}`}>
          New Leads ({myLeads.filter(l => l.status === 'new' && l.createdAt.startsWith(today)).length})
        </button>
        <button onClick={() => setFilter('interested')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === 'interested' ? 'bg-emerald-100 text-emerald-800' : 'text-slate-600 hover:bg-slate-100'}`}>
          Interested ({myLeads.filter(l => l.status === 'interested').length})
        </button>
        <button onClick={() => setFilter('converted')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === 'converted' ? 'bg-purple-100 text-purple-800' : 'text-slate-600 hover:bg-slate-100'}`}>
          Converted ({myLeads.filter(l => l.status === 'converted' || l.status === 'converted_approved').length})
        </button>
        <button onClick={() => setFilter('not_interested')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === 'not_interested' ? 'bg-red-100 text-red-800' : 'text-slate-600 hover:bg-slate-100'}`}>
          Not Interested ({myLeads.filter(l => l.status === 'not_interested').length})
        </button>
        <button onClick={() => setFilter('follow_up')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === 'follow_up' ? 'bg-blue-100 text-blue-800' : 'text-slate-600 hover:bg-slate-100'}`}>
          Follow Up ({myLeads.filter(l => l.status === 'follow_up').length})
        </button>
        <button onClick={() => setFilter('not_responsive')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filter === 'not_responsive' ? 'bg-slate-200 text-slate-800' : 'text-slate-600 hover:bg-slate-100'}`}>
          Not Responsive ({myLeads.filter(l => l.status === 'not_responsive').length})
        </button>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-none shadow-sm bg-transparent">
        <CardContent className="p-0 flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredLeads.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-500">
                No leads found in this category.
              </div>
            )}
            {filteredLeads.map(lead => (
              <div 
                key={lead.id}
                className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-slate-900 text-lg">{lead.phone}</h3>
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${getStatusColor(lead.status)}`}>
                    {lead.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500 line-clamp-3 mb-4">
                    {lead.notes ? <><strong className="text-slate-700">Notes:</strong> {lead.notes}</> : <span className="italic">No notes added</span>}
                  </p>
                  {lead.status === 'interested' && (
                    <div className="mt-auto space-y-1 mb-4 border border-emerald-100 bg-emerald-50/50 p-2 rounded-lg">
                      {lead.businessType && <p className="text-[10px] text-emerald-800"><span className="font-semibold">Type:</span> {lead.businessType}</p>}
                      {lead.serviceRequired && <p className="text-[10px] text-emerald-800"><span className="font-semibold">Service:</span> {lead.serviceRequired}</p>}
                      {lead.budget && <p className="text-[10px] text-emerald-800"><span className="font-semibold">Budget:</span> {lead.budget}</p>}
                    </div>
                  )}
                </div>
                <div className="mt-auto pt-3 border-t border-slate-100 flex gap-2">
                  <button 
                    onClick={() => handleCallAndOpenCRM(lead)}
                    className="flex-1 flex items-center justify-center space-x-2 py-2 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-600 rounded-lg text-sm font-semibold transition-colors group"
                  >
                    <Phone className="w-4 h-4 group-hover:animate-pulse" />
                    <span>Call & Update CRM</span>
                  </button>
                  <a 
                    href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-green-50 hover:bg-green-600 hover:text-white text-green-600 rounded-lg transition-colors group"
                    title="Chat on WhatsApp"
                  >
                    <svg className="w-5 h-5 group-hover:animate-pulse" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* CRM Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h2 className="font-bold text-lg text-slate-800 flex items-center space-x-2">
                <Phone className="w-5 h-5 text-blue-500" />
                <span>Active Call: {selectedLead.phone}</span>
              </h2>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Question 1: Contacted? */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase text-slate-700 tracking-wider">1. Was the customer contacted?</h3>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => { setWasContacted(true); if (statusSelection === 'not_responsive' || statusSelection === 'new') setStatusSelection('follow_up'); }}
                    className={`flex-1 p-3 border rounded-xl text-sm font-bold transition-all ${wasContacted === true ? 'bg-blue-100 border-blue-500 text-blue-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                  >
                    Yes, spoke to them
                  </button>
                  <button 
                    onClick={() => { setWasContacted(false); setStatusSelection('not_responsive'); }}
                    className={`flex-1 p-3 border rounded-xl text-sm font-bold transition-all ${wasContacted === false ? 'bg-slate-200 border-slate-500 text-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                  >
                    No answer / Unreachable
                  </button>
                </div>
              </div>

              {/* Question 2: Interested? (Only if Contacted) */}
              {wasContacted === true && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-bold uppercase text-slate-700 tracking-wider">2. What was the outcome?</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <button 
                      onClick={() => setStatusSelection('interested')}
                      className={`p-3 border rounded-xl text-sm font-bold transition-all ${statusSelection === 'interested' ? 'bg-emerald-100 border-emerald-500 text-emerald-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      Interested
                    </button>
                    <button 
                      onClick={() => setStatusSelection('converted')}
                      className={`p-3 border rounded-xl text-sm font-bold transition-all ${statusSelection === 'converted' ? 'bg-purple-100 border-purple-500 text-purple-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      Converted
                    </button>
                    <button 
                      onClick={() => setStatusSelection('follow_up')}
                      className={`p-3 border rounded-xl text-sm font-bold transition-all ${statusSelection === 'follow_up' ? 'bg-blue-100 border-blue-500 text-blue-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      Needs Follow Up
                    </button>
                    <button 
                      onClick={() => setStatusSelection('not_interested')}
                      className={`p-3 border rounded-xl text-sm font-bold transition-all ${statusSelection === 'not_interested' ? 'bg-red-100 border-red-500 text-red-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      Not Interested
                    </button>
                  </div>
                </div>
              )}

              {wasContacted === true && statusSelection === 'follow_up' && (
                <div className="space-y-4 pt-4 border-t border-slate-100 bg-blue-50/30 p-4 rounded-xl border border-blue-100">
                  <h3 className="text-sm font-bold uppercase text-blue-700 tracking-wider flex items-center">
                    <Clock className="w-5 h-5 mr-2" /> 3. Follow Up Details
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                    <input type="date" className="w-full border border-blue-200 rounded-md p-2 text-sm focus:outline-blue-500 focus:ring-1 focus:ring-blue-500 bg-white mb-3" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} />
                    
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {TIME_SLOTS.map((time) => (
                        <button
                          key={time}
                          onClick={() => setFollowUpTime(time)}
                          className={`py-2 px-1 rounded border text-xs font-semibold transition-colors ${followUpTime === time ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:bg-blue-50'}`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {wasContacted === true && (statusSelection === 'interested' || statusSelection === 'converted') && (
                <div className="space-y-4 pt-4 border-t border-slate-100 bg-emerald-50/30 p-4 rounded-xl border border-emerald-100">
                  <h3 className="text-sm font-bold uppercase text-emerald-700 tracking-wider flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2" /> 3. Client Requirements
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Customer Name</label>
                      <input type="text" className="w-full border border-emerald-200 rounded-md p-2 text-sm focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="e.g. John Doe" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Number</label>
                      <input type="text" className="w-full border border-emerald-200 rounded-md p-2 text-sm focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white" value={customerContact} onChange={e => setCustomerContact(e.target.value)} placeholder="e.g. 1234567890" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Business Type</label>
                    <input type="text" className="w-full border border-emerald-200 rounded-md p-2 text-sm focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white" value={businessType} onChange={e => setBusinessType(e.target.value)} placeholder="e.g. Retail, Tech, Agency" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Service Required</label>
                    <input type="text" className="w-full border border-emerald-200 rounded-md p-2 text-sm focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white" value={serviceRequired} onChange={e => setServiceRequired(e.target.value)} placeholder="e.g. Web Development" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Budget</label>
                      <input type="text" className="w-full border border-emerald-200 rounded-md p-2 text-sm focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white" value={budget} onChange={e => setBudget(e.target.value)} placeholder="e.g. $5000" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Timeline</label>
                      <input type="text" className="w-full border border-emerald-200 rounded-md p-2 text-sm focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white" value={timeline} onChange={e => setTimeline(e.target.value)} placeholder="e.g. 2 Months" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Business Address</label>
                    <input type="text" className="w-full border border-emerald-200 rounded-md p-2 text-sm focus:outline-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-white" value={businessAddress} onChange={e => setBusinessAddress(e.target.value)} placeholder="e.g. 123 Main St, City" />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Conversation Notes / Next Steps</label>
                <textarea 
                  className="w-full h-24 p-3 border border-slate-200 rounded-lg text-sm focus:outline-blue-500"
                  placeholder="Enter detailed notes here..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button 
                onClick={saveCRM}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-lg text-sm transition-colors flex items-center space-x-2 shadow-sm"
              >
                <Save className="w-4 h-4" />
                <span>Save & Submit to Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

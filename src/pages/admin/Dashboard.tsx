import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card'
import { Users, PhoneCall, CheckCircle, Clock, Phone } from 'lucide-react'
import { store, Lead, Employee, WithdrawalRequest } from '@/src/lib/store'
import { Button } from '@/src/components/ui/button'
import { supabase } from '@/src/supabaseClient'

function SignedImage({ path, alt }: { path: string; alt: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!path) return;
    if (path.startsWith('http')) {
      setUrl(path);
      return;
    }
    supabase.storage
      .from("Web Files")
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (data?.signedUrl) setUrl(data.signedUrl);
      });
  }, [path]);
  if (!url)
    return (
      <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse shrink-0" />
    );
  return (
    <img
      src={url}
      alt={alt}
      className="w-8 h-8 rounded-full object-cover shrink-0"
    />
  );
}

export default function AdminDashboard() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([])
  const [bulkInput, setBulkInput] = useState('')
  const [selectedEmps, setSelectedEmps] = useState<string[]>([])

  const loadData = async () => {
    setEmployees(await store.getEmployees())
    setLeads(await store.getLeads())
    setWithdrawalRequests(await store.getWithdrawalRequests())
  }

  useEffect(() => {
    loadData()
    const handleUpdate = () => loadData()
    window.addEventListener('store_update', handleUpdate)
    return () => window.removeEventListener('store_update', handleUpdate)
  }, [])

  const unassignedLeads = leads.filter(l => !l.assignedTo)
  const interestedLeads = leads.filter(l => l.status === 'interested')
  const pendingConvertedLeads = leads.filter(l => l.status === 'converted')
  const pendingWithdrawals = withdrawalRequests.filter(r => r.status === 'pending')

  const handleApproveConversion = async (id: string) => {
    await store.updateLead(id, { status: 'converted_approved' })
  }

  const handleApproveWithdrawal = async (id: string) => {
    await store.updateWithdrawalStatus(id, 'approved')
  }

  const handleBulkUpload = async () => {
    if (!bulkInput.trim()) return;
    const phones = bulkInput.split(/[\s,]+/).map(p => p.trim()).filter(Boolean);
    if (phones.length > 0) {
      await store.addLeads(phones, selectedEmps);
      setBulkInput('');
    }
  }

  const handleAssign = async () => {
    if (selectedEmps.length === 0 || unassignedLeads.length === 0) return;
    await store.assignLeads(unassignedLeads.map(l => l.id), selectedEmps);
    setSelectedEmps([]);
  }

  return (
    <div className="flex-1 overflow-y-auto flex flex-col space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Leads</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold">{leads.length}</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Unassigned</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold">{unassignedLeads.length}</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-blue-500">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Interested</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold">{interestedLeads.length}</span>
            <span className="text-blue-600 text-xs font-bold italic">Live</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm bg-blue-600">
          <p className="text-blue-100 text-xs font-semibold uppercase tracking-wider">Active Agents</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white">{employees.length}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2 space-y-6">
          
          {/* Active Agents & Distribution */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
              <h2 className="font-bold text-slate-700">Select Employees for Lead Distribution</h2>
              <button 
                onClick={handleAssign}
                disabled={selectedEmps.length === 0 || unassignedLeads.length === 0}
                className="text-xs font-bold bg-blue-600 text-white px-3 py-1.5 rounded disabled:opacity-50"
              >
                Distribute Unassigned ({unassignedLeads.length})
              </button>
            </div>
            <div className="flex-1 overflow-x-auto p-0">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] uppercase text-slate-400 font-bold">
                  <tr>
                    <th className="px-6 py-3 whitespace-nowrap">Select</th>
                    <th className="px-6 py-3 whitespace-nowrap">Agent</th>
                    <th className="px-6 py-3 whitespace-nowrap text-center">Total Pipeline</th>
                    <th className="px-6 py-3 text-center whitespace-nowrap">New (Pending)</th>
                    <th className="px-6 py-3 text-center whitespace-nowrap">Interested</th>
                    <th className="px-6 py-3 text-center whitespace-nowrap">Follow-ups</th>
                    <th className="px-6 py-3 text-center whitespace-nowrap">Converted</th>
                    <th className="px-6 py-3 text-center whitespace-nowrap">Today Contacted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {employees.map(emp => {
                    const empLeads = leads.filter(l => l.assignedTo === emp.email);
                    const empPending = empLeads.filter(l => l.status === 'new').length;
                    const empInterested = empLeads.filter(l => l.status === 'interested').length;
                    const empFollowups = empLeads.filter(l => l.status === 'follow_up').length;
                    const empConverted = empLeads.filter(l => l.status === 'converted_approved').length;
                    
                    const today = new Date().toISOString().split('T')[0];
                    const empTodayContacted = empLeads.filter(l => l.status !== 'new' && l.updatedAt.startsWith(today)).length;
                    
                    return (
                      <tr key={emp.email} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 rounded text-blue-600"
                            checked={selectedEmps.includes(emp.email)}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedEmps(p => [...p, emp.email])
                              else setSelectedEmps(p => p.filter(e => e !== emp.email))
                            }}
                          />
                        </td>
                        <td className="px-6 py-4 flex items-center space-x-3">
                          {emp.profilePicture ? (
                            <SignedImage path={emp.profilePicture} alt="avatar" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500 shrink-0">
                              {emp.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="font-semibold text-slate-900">{emp.name}</p>
                              {emp.employeeId && (
                                <span className="bg-slate-100 text-slate-600 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border border-slate-200">
                                  {emp.employeeId}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400">{emp.email}</p>
                          </div>
                          {emp.contactNumber && (
                            <a href={`tel:${emp.contactNumber}`} className="ml-2 w-7 h-7 rounded-full bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-100 transition-colors shrink-0" title={`Call ${emp.name}`}>
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center font-mono">{empLeads.length}</td>
                        <td className="px-6 py-4 text-center font-bold text-amber-600">{empPending}</td>
                        <td className="px-6 py-4 text-center font-bold text-blue-600">{empInterested}</td>
                        <td className="px-6 py-4 text-center font-bold text-purple-600">{empFollowups}</td>
                        <td className="px-6 py-4 text-center font-bold text-emerald-600">{empConverted}</td>
                        <td className="px-6 py-4 text-center font-bold text-indigo-600">{empTodayContacted}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Conversions */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden mb-6">
            <div className="border-b border-slate-100 p-4 bg-purple-50/50 flex justify-between items-center">
              <h2 className="font-bold text-slate-700">Pending Conversions</h2>
              <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded-full">{pendingConvertedLeads.length}</span>
            </div>
            <div className="p-4 space-y-4">
              {pendingConvertedLeads.length === 0 && <p className="text-sm text-slate-500">No pending conversions.</p>}
              {pendingConvertedLeads.map(lead => (
                <div key={lead.id} className="border border-purple-200 p-4 rounded-lg bg-purple-50/30 text-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold text-slate-900 text-base">{lead.customerName || lead.phone}</p>
                      <p className="text-xs text-slate-500 font-mono">{lead.phone}</p>
                      <p className="text-xs text-slate-500 mt-1">Assigned to: <span className="font-medium text-slate-700">{lead.assignedTo}</span></p>
                    </div>
                    <Button size="sm" onClick={() => handleApproveConversion(lead.id)} className="bg-purple-600 hover:bg-purple-700 text-xs">
                      Approve Conversion
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-white p-3 rounded-lg border border-purple-100">
                    <p><strong className="text-slate-800">Business:</strong> {lead.businessType || 'N/A'}</p>
                    <p><strong className="text-slate-800">Service:</strong> {lead.serviceRequired || 'N/A'}</p>
                    <p><strong className="text-slate-800">Budget:</strong> {lead.budget || 'N/A'}</p>
                    <p><strong className="text-slate-800">Timeline:</strong> {lead.timeline || 'N/A'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Withdrawals */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden mb-6">
            <div className="border-b border-slate-100 p-4 bg-amber-50/50 flex justify-between items-center">
              <h2 className="font-bold text-slate-700">Pending Withdrawals</h2>
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded-full">{pendingWithdrawals.length}</span>
            </div>
            <div className="p-4 space-y-4">
              {pendingWithdrawals.length === 0 && <p className="text-sm text-slate-500">No pending withdrawal requests.</p>}
              {pendingWithdrawals.map(req => (
                <div key={req.id} className="border border-amber-200 p-4 rounded-lg bg-amber-50/30 text-sm flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900 text-base">₹{req.amount}</p>
                    <p className="text-xs text-slate-500 font-mono mt-1">UPI: {req.upiId}</p>
                    <p className="text-xs text-slate-500 mt-1">Requested by: <span className="font-medium text-slate-700">{req.employeeEmail}</span></p>
                  </div>
                  <Button size="sm" onClick={() => handleApproveWithdrawal(req.id)} className="bg-amber-600 hover:bg-amber-700 text-xs text-white border-0">
                    Approve Payment
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Interested Leads */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50">
              <h2 className="font-bold text-slate-700">Interested Leads</h2>
            </div>
            <div className="p-4 space-y-4">
              {interestedLeads.length === 0 && <p className="text-sm text-slate-500">No interested leads yet.</p>}
              {interestedLeads.map(lead => (
                <div key={lead.id} className="border border-slate-100 p-4 rounded-lg bg-blue-50/30 text-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-slate-900">{lead.phone}</p>
                      <p className="text-xs text-slate-500">Assigned to: {lead.assignedTo}</p>
                    </div>
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-[10px] font-bold">
                      {lead.businessType || 'N/A'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                    <p><strong className="text-slate-800">Service:</strong> {lead.serviceRequired}</p>
                    <p><strong className="text-slate-800">Budget:</strong> {lead.budget}</p>
                    <p><strong className="text-slate-800">Timeline:</strong> {lead.timeline}</p>
                  </div>
                  {lead.notes && (
                    <p className="mt-2 text-xs text-slate-500 bg-white p-2 rounded border border-slate-100">
                      <strong>Notes:</strong> {lead.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="font-bold text-slate-700 mb-4">Bulk Upload Leads</h3>
            <p className="text-xs text-slate-500 mb-2">Enter comma-separated phone numbers</p>
            <textarea
              className="w-full h-32 p-3 border border-slate-200 rounded-lg text-sm focus:outline-blue-500 mb-4"
              placeholder="e.g. +919876543210, +919876543211..."
              value={bulkInput}
              onChange={e => setBulkInput(e.target.value)}
            ></textarea>
            <button 
              onClick={handleBulkUpload}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 transition-colors text-white rounded-lg text-sm font-bold flex items-center justify-center space-x-2"
            >
              Add Leads to Pool
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

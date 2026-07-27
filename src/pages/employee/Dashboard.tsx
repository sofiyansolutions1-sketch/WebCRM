import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card'
import { Phone, Users, CheckCircle, Clock, Save, X, Target, Briefcase } from 'lucide-react'
import { Button } from '@/src/components/ui/button'
import { supabase } from '@/src/supabaseClient'
import { store, Lead, Employee } from '@/src/lib/store'
import { useNavigate } from 'react-router'

export default function EmployeeDashboard() {
  const navigate = useNavigate()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [myLeads, setMyLeads] = useState<Lead[]>([])
  const [employeeProfile, setEmployeeProfile] = useState<Employee | null>(null)

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const email = user?.email || 'emp1@test.com' // Fallback for dev
    setUserEmail(email)
    
    const allLeads = await store.getLeads()
    setMyLeads(allLeads.filter(l => l.assignedTo === email))
    
    const emps = await store.getEmployees();
    const emp = emps.find(e => e.email === email)
    setEmployeeProfile(emp || null)
  }

  useEffect(() => {
    loadData()
    const handleUpdate = () => loadData()
    window.addEventListener('store_update', handleUpdate)
    return () => window.removeEventListener('store_update', handleUpdate)
  }, [])

  const today = new Date().toISOString().split('T')[0];
  const newLeads = myLeads.filter(l => l.status === 'new' && l.createdAt.startsWith(today))
  const interestedLeads = myLeads.filter(l => l.status === 'interested')
  const followUpLeads = myLeads.filter(l => l.status === 'follow_up')
  
  const todayContactedLeads = myLeads.filter(l => l.status !== 'new' && l.updatedAt.startsWith(today))
  const convertedLeads = myLeads.filter(l => l.status === 'converted_approved')
  const convertedCount = convertedLeads.length;
  const targetLeads = 10;
  const remainingTarget = Math.max(0, targetLeads - convertedCount);
  const incentive = convertedCount * 500;
  
  let baseSalary = 8000;
  let penalty = 0;
  let fixedSalary = 0;

  if (convertedCount >= 10) {
    fixedSalary = baseSalary;
  } else if (convertedCount >= 5) {
    penalty = (10 - convertedCount) * 500;
    fixedSalary = baseSalary - penalty;
  } else {
    fixedSalary = 0;
  }
  
  const totalEarnings = fixedSalary + incentive;

  return (
    <div className="flex-1 overflow-y-auto flex flex-col space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <h1 className="text-3xl font-black text-blue-600 tracking-tight">Welcome to {employeeProfile?.name || 'Employee'}</h1>
            {employeeProfile?.employeeId && (
              <span className="bg-blue-100 text-blue-700 text-sm font-mono font-bold px-3 py-1 rounded-full border border-blue-200">
                {employeeProfile.employeeId}
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold text-slate-900">Agent Overview</h2>
          <p className="text-sm text-slate-500">Your daily tasks and active leads pipeline</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-amber-800 flex items-center space-x-2">
              <Target className="w-4 h-4" />
              <span>New Leads</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-amber-900">{newLeads.length}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 border-emerald-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-emerald-800 flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>Interested</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-emerald-900">{interestedLeads.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-blue-800 flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>Follow Ups</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-blue-900">{followUpLeads.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-slate-600 flex items-center space-x-2">
              <Briefcase className="w-4 h-4" />
              <span>Total Pipeline</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{myLeads.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-purple-800 flex items-center space-x-2">
              <Phone className="w-4 h-4" />
              <span>Today Contacted</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-purple-900">{todayContactedLeads.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 border-indigo-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-indigo-800 flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>Converted</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-indigo-900">{convertedCount}</div>
          </CardContent>
        </Card>
      </div>


      <Card>
        <CardHeader>
          <CardTitle>Upcoming Follow Ups</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {followUpLeads.length === 0 && <p className="text-sm text-slate-500">No follow ups scheduled yet.</p>}
            {followUpLeads.map(lead => (
              <div 
                key={lead.id}
                onClick={() => navigate('/employee/leads')}
                className="p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md flex flex-col bg-blue-50/50 border-blue-200"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-800 text-lg">{lead.phone}</h3>
                  <span className="px-2 py-1 text-[10px] font-bold rounded uppercase bg-blue-100 text-blue-700">
                    FOLLOW UP
                  </span>
                </div>
                {lead.followUpDate && (
                  <div className="flex items-center space-x-1 text-sm font-semibold text-blue-800 mb-2">
                    <Clock className="w-4 h-4" />
                    <span>{lead.followUpDate}</span>
                  </div>
                )}
                <p className="text-xs text-slate-500 truncate flex-1">{lead.notes || 'No notes'}</p>
                <div className="mt-4 pt-3 border-t border-slate-100/50 flex justify-end">
                  <span className="text-blue-600 text-xs font-bold uppercase hover:underline">Update CRM &rarr;</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interested Leads Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {interestedLeads.length === 0 && <p className="text-sm text-slate-500">No interested leads found.</p>}
            {interestedLeads.map(lead => (
              <div key={lead.id} className="border border-emerald-100 bg-emerald-50/30 p-4 rounded-xl flex flex-col">
                <h3 className="font-bold text-slate-900 mb-2">{lead.phone}</h3>
                <div className="space-y-1 mb-3 flex-1">
                  {lead.businessType && <p className="text-[11px] text-emerald-800"><span className="font-semibold">Type:</span> {lead.businessType}</p>}
                  {lead.serviceRequired && <p className="text-[11px] text-emerald-800"><span className="font-semibold">Service:</span> {lead.serviceRequired}</p>}
                  {lead.budget && <p className="text-[11px] text-emerald-800"><span className="font-semibold">Budget:</span> {lead.budget}</p>}
                  {lead.timeline && <p className="text-[11px] text-emerald-800"><span className="font-semibold">Timeline:</span> {lead.timeline}</p>}
                </div>
                {lead.notes && (
                   <p className="text-xs text-slate-600 bg-white p-2 rounded-lg border border-emerald-100/50">
                     {lead.notes}
                   </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

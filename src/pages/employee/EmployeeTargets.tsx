import React, { useState, useEffect } from 'react'
import { Card, CardContent } from '@/src/components/ui/card'
import { Target, Wallet, Clock, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '@/src/components/ui/button'
import { supabase } from '@/src/supabaseClient'
import { store, Lead, WithdrawalRequest } from '@/src/lib/store'

export default function EmployeeTargets() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [myLeads, setMyLeads] = useState<Lead[]>([])
  const [myRequests, setMyRequests] = useState<WithdrawalRequest[]>([])
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [upiId, setUpiId] = useState('')
  const [withdrawAmount, setWithdrawAmount] = useState('')

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const email = user?.email || 'emp1@test.com' // Fallback for dev
    setUserEmail(email)
    
    const allLeads = await store.getLeads()
    setMyLeads(allLeads.filter(l => l.assignedTo === email))

    const allReqs = await store.getWithdrawalRequests()
    setMyRequests(allReqs.filter(r => r.employeeEmail === email).sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()))
  }

  useEffect(() => {
    loadData()
    const handleUpdate = () => loadData()
    window.addEventListener('store_update', handleUpdate)
    return () => window.removeEventListener('store_update', handleUpdate)
  }, [])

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

  const canWithdraw = () => {
    if (totalEarnings === 0) return false;
    if (myRequests.some(r => r.status === 'pending')) return false; // Already have pending request
    
    // Check if there is a request in the last 30 days
    if (myRequests.length > 0) {
      const lastReq = myRequests[0];
      const daysSince = (new Date().getTime() - new Date(lastReq.requestedAt).getTime()) / (1000 * 3600 * 24);
      if (daysSince < 30) return false;
    }
    return true;
  }

  const handleWithdraw = async () => {
    const amountNum = parseFloat(withdrawAmount);
    if (!upiId.trim() || isNaN(amountNum) || amountNum <= 0 || amountNum > totalEarnings || !userEmail || !canWithdraw()) return;
    await store.requestWithdrawal(userEmail, upiId, amountNum);
    setUpiId('');
    setWithdrawAmount('');
    setShowWithdrawModal(false);
  }

  return (
    <div className="flex-1 overflow-y-auto flex flex-col space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Targets & Earnings</h2>
          <p className="text-sm text-slate-500">Track your monthly performance and estimated earnings</p>
        </div>
      </div>

      <Card className="bg-white border-indigo-100 overflow-hidden shadow-sm">
        <div className="bg-indigo-50/50 border-b border-indigo-100 p-4">
          <h3 className="font-bold text-indigo-900 flex items-center space-x-2">
            <Target className="w-5 h-5 text-indigo-600" />
            <span>Monthly Target & Earnings Overview</span>
          </h3>
        </div>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-slate-700 text-sm uppercase tracking-wider">Conversion Target</span>
                  <span className="font-bold text-indigo-700">{convertedCount} / {targetLeads} Leads</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden border border-slate-200 relative mb-2">
                  <div 
                    className="bg-indigo-500 h-4 rounded-full transition-all duration-500 relative overflow-hidden" 
                    style={{ width: `${Math.min(100, (convertedCount / targetLeads) * 100)}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20" style={{ backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent)' , backgroundSize: '1rem 1rem'}}></div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 font-medium">
                  {remainingTarget > 0 ? `${remainingTarget} more lead${remainingTarget > 1 ? 's' : ''} to achieve monthly target` : 'Monthly target achieved! 🎉'}
                </p>
              </div>
              
              <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-sm text-slate-700 space-y-2">
                <h4 className="font-bold text-slate-900 mb-2 uppercase tracking-wider text-xs">Rules & Regulations</h4>
                <ul className="list-disc pl-4 space-y-1 text-xs">
                  <li><span className="font-semibold text-red-600">&lt; 5 Leads:</span> No fixed salary. You only earn ₹500 incentive per lead.</li>
                  <li><span className="font-semibold text-amber-600">5 - 9 Leads:</span> Fixed salary with a penalty of ₹500 for each lead less than 10.</li>
                  <li><span className="font-semibold text-emerald-600">10 Leads:</span> Full fixed salary of ₹8000 + incentives.</li>
                  <li><span className="font-semibold text-indigo-600">&gt; 10 Leads:</span> Salary increase after 2 months based on performance.</li>
                  <li><span className="font-semibold text-purple-600">Withdrawals:</span> Can only be requested once every 30 days. Earnings will be credited to your UPI ID after admin approval.</li>
                </ul>
              </div>
            </div>
            
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col">
              <h4 className="font-bold text-slate-700 mb-4 border-b border-slate-200 pb-2 text-sm uppercase tracking-wider">Estimated Monthly Earnings</h4>
              <div className="space-y-3 text-sm flex-1">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Base Salary:</span>
                  <span className="font-medium text-slate-800">₹{baseSalary}</span>
                </div>
                {penalty > 0 && (
                  <div className="flex justify-between items-center text-red-600">
                    <span>Target Penalty:</span>
                    <span className="font-medium">-₹{penalty}</span>
                  </div>
                )}
                {convertedCount < 5 && (
                  <div className="flex justify-between items-center text-red-600">
                    <span>Target Penalty (&lt;5 leads):</span>
                    <span className="font-medium">-₹{baseSalary}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="text-slate-700 font-bold">Net Fixed Salary:</span>
                  <span className="font-bold text-slate-800">₹{fixedSalary}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Incentives (₹500 &times; {convertedCount} leads):</span>
                  <span className="font-bold text-emerald-600">+₹{incentive}</span>
                </div>
                <div className="pt-3 border-t-2 border-slate-200 flex justify-between items-center mt-2">
                  <span className="font-bold text-slate-800">Total Earnings:</span>
                  <span className="font-black text-indigo-700 text-2xl">₹{totalEarnings}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200">
                <Button 
                  onClick={() => {
                    setWithdrawAmount(totalEarnings.toString());
                    setShowWithdrawModal(true);
                  }}
                  disabled={!canWithdraw()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 flex items-center justify-center space-x-2"
                >
                  <Wallet className="w-5 h-5" />
                  <span>Withdraw Earnings (₹{totalEarnings})</span>
                </Button>
                {!canWithdraw() && totalEarnings > 0 && (
                  <p className="text-xs text-center text-red-500 mt-2 font-medium">You can only withdraw once every 30 days or you have a pending request.</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {myRequests.length > 0 && (
        <Card className="bg-white border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-slate-50 border-b border-slate-200 p-4">
            <h3 className="font-bold text-slate-900 flex items-center space-x-2">
              <Wallet className="w-5 h-5 text-slate-600" />
              <span>Withdrawal History</span>
            </h3>
          </div>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {myRequests.map(req => (
                <div key={req.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${req.status === 'pending' ? 'bg-amber-100 text-amber-600' : req.status === 'approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                      {req.status === 'pending' ? <Clock className="w-5 h-5" /> : req.status === 'approved' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">₹{req.amount}</p>
                      <p className="text-xs text-slate-500">{new Date(req.requestedAt).toLocaleDateString()} &bull; UPI: {req.upiId}</p>
                    </div>
                  </div>
                  <div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${req.status === 'pending' ? 'bg-amber-100 text-amber-700' : req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {req.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {showWithdrawModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">Withdraw Earnings</h3>
              <button onClick={() => setShowWithdrawModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-indigo-50 text-indigo-900 p-4 rounded-xl border border-indigo-100 flex justify-between items-center">
                <span className="font-semibold">Available to Withdraw</span>
                <span className="text-2xl font-black">₹{totalEarnings}</span>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Withdrawal Amount</label>
                <input 
                  type="number" 
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  max={totalEarnings}
                  placeholder="e.g. 5000" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">UPI ID</label>
                <input 
                  type="text" 
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. yourname@upi" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"
                />
              </div>
              <p className="text-xs text-slate-500">By submitting this request, you agree that withdrawals can only be made once every 30 days. Your request will be processed by an admin.</p>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setShowWithdrawModal(false)}>Cancel</Button>
              <Button onClick={handleWithdraw} disabled={!upiId.trim() || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > totalEarnings} className="bg-indigo-600 hover:bg-indigo-700">
                Submit Request
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

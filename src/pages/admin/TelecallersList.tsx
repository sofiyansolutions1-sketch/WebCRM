import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { store, Employee, Lead } from "@/src/lib/store";
import { supabase } from "@/src/supabaseClient";
import { FileText, Phone, Mail, MapPin, Briefcase, UserCircle, X, Download } from "lucide-react";

function SignedImage({ path, alt, className = "w-16 h-16" }: { path: string; alt: string; className?: string }) {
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
      <div className={`${className} rounded-full bg-slate-200 animate-pulse shrink-0`} />
    );
  return (
    <img
      src={url}
      alt={alt}
      className={`${className} rounded-full object-cover shrink-0`}
    />
  );
}

function EmployeeModal({ employee, leads, onClose }: { employee: Employee, leads: Lead[], onClose: () => void }) {
  const empLeads = leads.filter(l => l.assignedTo === employee.email);
  const pending = empLeads.filter(l => l.status === 'new').length;
  const interested = empLeads.filter(l => l.status === 'interested').length;
  const followups = empLeads.filter(l => l.status === 'follow_up').length;
  const converted = empLeads.filter(l => l.status === 'converted_approved').length;

  const [resumeUrl, setResumeUrl] = useState("");
  useEffect(() => {
    if (!employee.resume) return;
    if (employee.resume.startsWith('http')) {
      setResumeUrl(employee.resume);
      return;
    }
    supabase.storage
      .from("Web Files")
      .createSignedUrl(employee.resume, 3600)
      .then(({ data }) => {
        if (data?.signedUrl) setResumeUrl(data.signedUrl);
      });
  }, [employee.resume]);

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex justify-end">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50 sticky top-0 z-10">
          <h2 className="text-xl font-bold text-slate-900">Telecaller Profile</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Header Info */}
          <div className="flex items-center space-x-6">
            {employee.profilePicture ? (
              <SignedImage path={employee.profilePicture} alt={employee.name} className="w-24 h-24 shadow-sm" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-3xl shadow-sm">
                {employee.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center space-x-3 mb-1">
                <h3 className="text-2xl font-bold text-slate-900">{employee.name}</h3>
                {employee.employeeId && (
                  <span className="bg-slate-100 text-slate-600 text-sm font-mono font-bold px-2 py-1 rounded border border-slate-200">
                    {employee.employeeId}
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4 text-sm text-slate-500 mt-2">
                <span className="flex items-center"><Mail className="w-4 h-4 mr-1.5" /> {employee.email}</span>
                {employee.contactNumber && (
                  <span className="flex items-center"><Phone className="w-4 h-4 mr-1.5" /> {employee.contactNumber}</span>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-5 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Total Leads</p>
              <p className="text-xl font-black text-slate-700">{empLeads.length}</p>
            </div>
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 text-center">
              <p className="text-[10px] uppercase font-bold text-amber-600 mb-1">Pending</p>
              <p className="text-xl font-black text-amber-700">{pending}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-center">
              <p className="text-[10px] uppercase font-bold text-blue-600 mb-1">Interested</p>
              <p className="text-xl font-black text-blue-700">{interested}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 text-center">
              <p className="text-[10px] uppercase font-bold text-purple-600 mb-1">Follow-ups</p>
              <p className="text-xl font-black text-purple-700">{followups}</p>
            </div>
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-center">
              <p className="text-[10px] uppercase font-bold text-emerald-600 mb-1">Converted</p>
              <p className="text-xl font-black text-emerald-700">{converted}</p>
            </div>
          </div>

          {/* Registration Details */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center">
              <UserCircle className="w-4 h-4 mr-2" /> Registration Details
            </h4>
            <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
              <div className="grid grid-cols-2 divide-x divide-y divide-slate-200">
                <div className="p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">WhatsApp Number</p>
                  <p className="text-sm font-medium text-slate-700">{employee.whatsappNumber || '-'}</p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Date of Birth</p>
                  <p className="text-sm font-medium text-slate-700">{employee.dob || '-'}</p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Gender</p>
                  <p className="text-sm font-medium text-slate-700">{employee.gender || '-'}</p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Qualification</p>
                  <p className="text-sm font-medium text-slate-700">{employee.qualification || '-'}</p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Device</p>
                  <p className="text-sm font-medium text-slate-700">{employee.device || '-'}</p>
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Landmark</p>
                  <p className="text-sm font-medium text-slate-700">{employee.landmark || '-'}</p>
                </div>
                <div className="p-4 col-span-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Work Experience</p>
                  <p className="text-sm font-medium text-slate-700 whitespace-pre-wrap">{employee.workExperience || '-'}</p>
                </div>
                <div className="p-4 col-span-2 border-t">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center">
                    <MapPin className="w-3 h-3 mr-1" /> Address
                  </p>
                  <p className="text-sm font-medium text-slate-700">{employee.address || '-'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Resume */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center">
              <Briefcase className="w-4 h-4 mr-2" /> Attached Resume
            </h4>
            {resumeUrl ? (
              <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-between bg-white shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-50 text-red-600 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-700">Resume PDF Document</p>
                    <p className="text-xs text-slate-400">Uploaded during registration</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold rounded-lg transition-colors">
                    View
                  </a>
                  <a href={resumeUrl} download className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-colors">
                    <Download className="w-4 h-4 mr-2" /> Download
                  </a>
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 bg-slate-50">
                <FileText className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-sm font-medium">No resume uploaded</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TelecallersList() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const loadData = async () => {
    // Only show registered employees or specific telecaller role if there is one.
    // For now we assume all employees are telecallers since we use `await store.getEmployees()`.
    const emps = await store.getEmployees();
    setEmployees(emps.filter(e => e.isRegistered));
    setLeads(await store.getLeads());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener("store_update", handleUpdate);
    return () => window.removeEventListener("store_update", handleUpdate);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Telecallers
          </h2>
          <p className="text-sm text-slate-500">
            View profiles and registration data of registered telecallers.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map((emp) => (
          <Card 
            key={emp.email} 
            className="hover:shadow-md transition-shadow cursor-pointer overflow-hidden border-slate-200 group"
            onClick={() => setSelectedEmployee(emp)}
          >
            <div className="h-16 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
            <CardContent className="p-6 relative pt-0">
              <div className="flex justify-between items-end mb-4">
                <div className="-mt-10 p-1 bg-white rounded-full inline-block">
                  {emp.profilePicture ? (
                    <SignedImage path={emp.profilePicture} alt={emp.name} className="w-20 h-20 shadow-sm" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-2xl shadow-sm border-4 border-white">
                      {emp.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                {emp.employeeId && (
                  <span className="bg-slate-100 text-slate-600 text-xs font-mono font-bold px-2 py-1 rounded border border-slate-200 mb-2">
                    {emp.employeeId}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{emp.name}</h3>
                <div className="text-xs text-slate-500 mt-1 space-y-1">
                  <p className="flex items-center"><Mail className="w-3 h-3 mr-1.5 shrink-0" /> <span className="truncate">{emp.email}</span></p>
                  {emp.contactNumber && (
                    <p className="flex items-center"><Phone className="w-3 h-3 mr-1.5 shrink-0" /> {emp.contactNumber}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center text-sm font-bold text-blue-600">
                View Profile Details
                <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  &rarr;
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {employees.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-medium text-slate-900">No telecallers found</p>
            <p className="text-sm">New registered employees will appear here.</p>
          </div>
        )}
      </div>

      {selectedEmployee && (
        <EmployeeModal 
          employee={selectedEmployee} 
          leads={leads}
          onClose={() => setSelectedEmployee(null)} 
        />
      )}
    </div>
  );
}

// Just for icon missing
import { Users } from 'lucide-react';

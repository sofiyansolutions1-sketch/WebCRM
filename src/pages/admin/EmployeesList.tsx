import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { store, Employee, Lead } from "@/src/lib/store";
import { supabase } from "@/src/supabaseClient";
import { Trash2, FileText, Phone } from "lucide-react";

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
      <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse shrink-0" />
    );
  return (
    <img
      src={url}
      alt={alt}
      className="w-10 h-10 rounded-full object-cover shrink-0"
    />
  );
}

function SignedLink({ path, label }: { path: string; label: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!path) return;
    supabase.storage
      .from("Web Files")
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (data?.signedUrl) setUrl(data.signedUrl);
      });
  }, [path]);

  if (!url) return <span className="text-slate-400 text-xs">Loading...</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="text-blue-600 hover:underline text-xs flex items-center space-x-1"
    >
      <FileText className="w-3 h-3" />
      <span>{label}</span>
    </a>
  );
}

export default function EmployeesList() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  const loadData = async () => {
    setEmployees(await store.getEmployees());
    setLeads(await store.getLeads());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener("store_update", handleUpdate);
    return () => window.removeEventListener("store_update", handleUpdate);
  }, []);

  const handleDeleteFile = async (
    email: string,
    type: "profilePicture" | "resume",
    path: string,
  ) => {
    if (!path || !confirm(`Are you sure you want to delete this ${type}?`))
      return;
    try {
      await supabase.storage.from("Web Files").remove([path]);
      await store.updateEmployee(email, { [type]: "" });
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Employee Tracking
          </h2>
          <p className="text-sm text-slate-500">
            Monitor employee performance and call metrics.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Employees</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Employee Name
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">
                    Assigned Leads
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">
                    Contacted
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">
                    Interested
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">
                    Files
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {employees.map((emp) => {
                  const empLeads = leads.filter(
                    (l) => l.assignedTo === emp.email,
                  );
                  const contacted = empLeads.filter(
                    (l) => l.status !== "new",
                  ).length;
                  const interested = empLeads.filter(
                    (l) => l.status === "interested",
                  ).length;

                  return (
                    <tr
                      key={emp.email}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          {emp.profilePicture ? (
                            <div className="relative group shrink-0">
                              <SignedImage
                                path={emp.profilePicture}
                                alt={emp.name}
                              />
                              <button
                                onClick={() =>
                                  handleDeleteFile(
                                    emp.email,
                                    "profilePicture",
                                    emp.profilePicture!,
                                  )
                                }
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] hidden group-hover:flex"
                                title="Delete Avatar"
                              >
                                &times;
                              </button>
                            </div>
                          ) : (
                            <div className="w-10 h-10 shrink-0 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                              {emp.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <p className="font-semibold text-slate-900">
                                {emp.name}
                              </p>
                              {emp.employeeId && (
                                <span className="bg-slate-100 text-slate-600 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border border-slate-200">
                                  {emp.employeeId}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400">
                              {emp.email}
                            </p>
                          </div>
                          {emp.contactNumber && (
                            <a href={`tel:${emp.contactNumber}`} className="ml-auto w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-100 transition-colors" title={`Call ${emp.name}`}>
                              <Phone className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-mono text-lg font-semibold text-slate-800">
                          {empLeads.length}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-mono text-lg font-semibold text-slate-800">
                          {contacted}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold text-blue-600">
                          {interested}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {emp.resume ? (
                          <div className="flex items-center justify-center space-x-2 bg-slate-50 p-1.5 rounded-lg border border-slate-100 w-fit mx-auto">
                            <SignedLink path={emp.resume} label="Resume" />
                            <button
                              onClick={() =>
                                handleDeleteFile(
                                  emp.email,
                                  "resume",
                                  emp.resume!,
                                )
                              }
                              className="text-red-500 hover:text-red-700 p-0.5"
                              title="Delete Resume"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 text-xs font-semibold rounded-full ${emp.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                        >
                          {emp.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

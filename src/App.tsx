/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router"
import { AppLayout } from "./components/layout/AppLayout"
import Login from "./pages/auth/Login"
import AdminDashboard from "./pages/admin/Dashboard"
import EmployeesList from "./pages/admin/EmployeesList"
import AdminMessages from "./pages/admin/AdminMessages"
import TelecallersList from "./pages/admin/TelecallersList"
import AdminPortfolio from "./pages/admin/AdminPortfolio"
import EmployeeDashboard from "./pages/employee/Dashboard"
import EmployeeLeads from "./pages/employee/EmployeeLeads"
import EmployeeMessages from "./pages/employee/EmployeeMessages"
import EmployeeTargets from "./pages/employee/EmployeeTargets"
import EmployeePortfolio from "./pages/employee/EmployeePortfolio"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AppLayout role="admin" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="employees" element={<EmployeesList />} />
          <Route path="telecallers" element={<TelecallersList />} />
          <Route path="portfolio" element={<AdminPortfolio />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="*" element={<div className="p-6 text-slate-500">View under construction (Phase 1 Preview)</div>} />
        </Route>

        {/* Employee Routes */}
        <Route path="/employee" element={<AppLayout role="employee" />}>
          <Route index element={<EmployeeDashboard />} />
          <Route path="leads" element={<EmployeeLeads />} />
          <Route path="portfolio" element={<EmployeePortfolio />} />
          <Route path="messages" element={<EmployeeMessages />} />
          <Route path="targets" element={<EmployeeTargets />} />
          <Route path="*" element={<div className="p-6 text-slate-500">View under construction (Phase 1 Preview)</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

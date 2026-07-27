import React, { useState, useEffect } from "react"
import { Outlet, Link, useLocation } from "react-router"
import { Menu, X, LayoutDashboard, Users, PhoneCall, FileText, Settings, LogOut, Bell, Target, FolderOpen } from "lucide-react"
import { cn } from "@/src/lib/utils"
import { supabase } from "@/src/supabaseClient"
import { store, Message, Employee } from "@/src/lib/store"
import Registration from "@/src/pages/employee/Registration"

function SidebarAvatar({ role, email, profilePicPath }: { role: string, email: string, profilePicPath?: string }) {
  const [url, setUrl] = useState('');
  
  useEffect(() => {
    if (!profilePicPath) return;
    if (profilePicPath.startsWith('http')) {
      setUrl(profilePicPath);
      return;
    }
    supabase.storage.from('Web Files').createSignedUrl(profilePicPath, 3600).then(({ data }) => {
      if (data?.signedUrl) setUrl(data.signedUrl);
    });
  }, [profilePicPath]);

  if (url) {
    return <img src={url} alt="Profile" className="w-10 h-10 rounded-full object-cover border border-slate-600 shrink-0" />;
  }

  const initial = role === 'admin' ? 'A' : (email ? email.charAt(0).toUpperCase() : 'E');
  return (
    <div className="w-10 h-10 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-white font-bold shrink-0">
      {initial}
    </div>
  );
}

export function AppLayout({ role }: { role: 'admin' | 'employee' }) {
  const location = useLocation();
  const [userEmail, setUserEmail] = useState<string>('')
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [employeeData, setEmployeeData] = useState<Employee | null>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  
  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data?.user?.email) {
        setUserEmail(data.user.email)
        await updateUnreadCount(data.user.email, role)
        
        if (role === 'employee') {
          const emps = await store.getEmployees();
          const emp = emps.find(e => e.email === data.user.email);
          setEmployeeData(emp || null);
        }
      }
    })

    const handleUpdate = async () => {
      supabase.auth.getUser().then(async ({ data }) => {
        if (data?.user?.email) {
          await updateUnreadCount(data.user.email, role)
          
          if (role === 'employee') {
            const emps = await store.getEmployees();
          const emp = emps.find(e => e.email === data.user.email);
            setEmployeeData(emp || null);
          }
        }
      })
    }

    window.addEventListener('store_update', handleUpdate)
    return () => window.removeEventListener('store_update', handleUpdate)
  }, [role])

  const updateUnreadCount = async (email: string, role: 'admin' | 'employee') => {
    const messages = await store.getMessages();
    let count = 0;
    if (role === 'admin') {
      count = messages.filter(m => m.receiverId === 'admin' && !m.isRead).length;
    } else {
      count = messages.filter(m => m.receiverId === email && !m.isRead).length;
    }
    setUnreadCount(count);
  }
  
  const adminLinks = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Employees", href: "/admin/employees", icon: Users },
    { name: "Telecallers", href: "/admin/telecallers", icon: PhoneCall },
    { name: "Portfolio", href: "/admin/portfolio", icon: FolderOpen },
    { name: "Messages", href: "/admin/messages", icon: Bell },
  ]
  
  const employeeLinks = [
    { name: "Dashboard", href: "/employee", icon: LayoutDashboard },
    { name: "Leads CRM", href: "/employee/leads", icon: PhoneCall },
    { name: "Portfolio", href: "/employee/portfolio", icon: FolderOpen },
    { name: "Messages", href: "/employee/messages", icon: Bell },
    { name: "Targets", href: "/employee/targets", icon: Target },
  ]
  
  const links = role === 'admin' ? adminLinks : employeeLinks;

  if (role === 'employee' && employeeData && employeeData.isRegistered === false) {
    return <Registration email={userEmail} onComplete={() => window.dispatchEvent(new Event('store_update'))} />
  }

  return (
    <div className="h-screen bg-slate-50 flex overflow-hidden font-sans text-slate-900">
      {/* Sidebar */}
      
      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={cn(
        "fixed md:static inset-y-0 left-0 z-50 w-64 bg-slate-900 flex flex-col h-full shrink-0 transition-transform duration-300 md:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>

        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white">S</div>
            <span className="text-white font-semibold text-lg tracking-tight">Sofiyan Solutions</span>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {links.map((link) => {
            const isActive = location.pathname === link.href;
            return (
              <Link
                key={link.name}
                to={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "px-3 py-2 rounded-md flex items-center justify-between font-medium transition-colors cursor-pointer",
                  isActive 
                    ? "bg-blue-600/10 text-blue-400" 
                    : "text-slate-400 hover:text-white"
                )}
              >
                <div className="flex items-center space-x-3">
                  <link.icon className="w-5 h-5" />
                  <span>{link.name}</span>
                </div>
                {link.name === 'Messages' && unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-5 text-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 mt-auto border-t border-slate-800">
          <div className="flex items-center space-x-3 mb-4">
            <SidebarAvatar role={role} email={userEmail} profilePicPath={employeeData?.profilePicture} />
            <div className="flex-1 truncate">
              <p className="text-white text-sm font-medium truncate">
                {userEmail || (role === 'admin' ? 'Admin' : 'Employee')}
              </p>
              <p className="text-slate-500 text-xs">
                {role === 'admin' ? 'Global Admin' : 'Staff'}
              </p>
            </div>
          </div>
          <Link to="/" onClick={() => supabase.auth.signOut()} className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-900/20 transition-colors">
            <LogOut className="w-5 h-5" />
            Logout
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        
        <header className="h-16 bg-white border-b px-4 sm:px-8 flex items-center shrink-0 space-x-4">
          <button 
            className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex-1 flex justify-between items-center">
          <h1 className="text-xl font-bold text-slate-800 capitalize">
            {location.pathname === '/admin' ? 'Enterprise Command Center' : location.pathname.split('/').pop() || 'Dashboard'}
          </h1>
          <div className="flex items-center space-x-4">
            <div className="relative hidden sm:block">
              <input type="text" placeholder="Search..." className="bg-slate-100 border-none rounded-full px-4 py-2 text-sm w-64 focus:ring-2 focus:ring-blue-500 transition-all outline-none" />
            </div>
          </div>
          </div>
        </header>
        <div className="flex-1 p-4 sm:p-8 overflow-y-auto flex flex-col space-y-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

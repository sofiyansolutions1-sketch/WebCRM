import re

filepath = 'src/components/layout/AppLayout.tsx'
with open(filepath, 'r') as f:
    content = f.read()

# Add Menu and X imports
content = content.replace("import { LayoutDashboard", "import { Menu, X, LayoutDashboard")

# Add state for mobile menu
content = content.replace("const [employeeData, setEmployeeData] = useState<Employee | null>(null)", 
                          "const [employeeData, setEmployeeData] = useState<Employee | null>(null)\n  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)")

# Replace the aside to include mobile overlay
sidebar_class = "w-64 bg-slate-900 flex flex-col h-full shrink-0 hidden md:flex"
new_aside = """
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
"""
content = content.replace('<aside className="w-64 bg-slate-900 flex flex-col h-full shrink-0 hidden md:flex">', new_aside)

# Make link clicks close mobile menu
content = content.replace('to={link.href}', 'to={link.href}\n                onClick={() => setIsMobileMenuOpen(false)}')

# Update header to have hamburger menu
header_start = '<header className="h-16 bg-white border-b px-4 sm:px-8 flex items-center justify-between shrink-0">'
new_header_start = """
        <header className="h-16 bg-white border-b px-4 sm:px-8 flex items-center shrink-0 space-x-4">
          <button 
            className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
"""
content = content.replace(header_start, new_header_start)

# Change justify-between manually
content = content.replace('<h1 className="text-xl font-bold text-slate-800 capitalize">', '<div className="flex-1 flex justify-between items-center">\n          <h1 className="text-xl font-bold text-slate-800 capitalize">')
content = content.replace('</div>\n        </header>', '</div>\n          </div>\n        </header>')

with open(filepath, 'w') as f:
    f.write(content)


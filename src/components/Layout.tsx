import React, { useState, useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import {
    LayoutDashboard,
    Building2,
    Users,
    Menu,
    X,
    ChevronRight,
    Sparkles,
    Bell,
    Settings,
    User
} from 'lucide-react'

const Layout: React.FC = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [isMobile, setIsMobile] = useState(false)
    const location = useLocation()

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 1024)
            if (window.innerWidth < 1024) {
                setSidebarOpen(false)
            } else {
                setSidebarOpen(true)
            }
        }
        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    const navItems = [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard, color: 'text-violet-500' },
        { path: '/tenants', label: 'Tenants', icon: Building2, color: 'text-blue-500' },
        { path: '/users', label: 'Users', icon: Users, color: 'text-emerald-500' },
    ]

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-violet-50/30">
            {/* Sidebar */}
            <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white/90 backdrop-blur-xl border-r border-gray-200/50
        transition-all duration-500 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
                <div className="flex items-center justify-between h-20 px-6 border-b border-gray-200/50">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-violet-500 rounded-xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity"></div>
                            <div className="relative w-10 h-10 bg-gradient-to-br from-violet-600 to-violet-400 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
                                <Sparkles className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-violet-400 bg-clip-text text-transparent">
                                Super Admin
                            </h1>
                            <p className="text-xs text-gray-500 font-medium">Management Dashboard</p>
                        </div>
                    </Link>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                <nav className="p-4 space-y-1.5">
                    <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Main Menu</p>
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path
                        const Icon = item.icon
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => isMobile && setSidebarOpen(false)}
                                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group
                  ${isActive
                                        ? 'bg-gradient-to-r from-violet-50 to-violet-100/50 text-violet-700 shadow-sm shadow-violet-100/50'
                                        : 'text-gray-600 hover:bg-gray-50/80 hover:text-gray-900'
                                    }
                `}
                            >
                                <div className={`
                  p-2 rounded-xl transition-all duration-300
                  ${isActive ? 'bg-violet-500/10' : 'group-hover:bg-gray-100'}
                `}>
                                    <Icon size={18} className={isActive ? 'text-violet-600' : 'text-gray-500'} />
                                </div>
                                <span className="font-medium">{item.label}</span>
                                {isActive && <ChevronRight size={16} className="ml-auto text-violet-400" />}
                            </Link>
                        )
                    })}
                </nav>

                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200/50 bg-white/50 backdrop-blur-sm">
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50/80 transition-colors cursor-pointer">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-violet-400 flex items-center justify-center shadow-lg shadow-violet-500/25">
                            <span className="text-white text-sm font-bold">AD</span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800">Admin User</p>
                            <p className="text-xs text-gray-500 truncate">admin@example.com</p>
                        </div>
                        <Settings size={16} className="text-gray-400" />
                    </div>
                </div>
            </aside>

            {/* Mobile overlay */}
            {sidebarOpen && isMobile && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main content */}
            <div className={`transition-all duration-500 ${sidebarOpen && !isMobile ? 'lg:ml-72' : ''}`}>
                {/* Header */}
                <header className="bg-white/70 backdrop-blur-xl border-b border-gray-200/50 h-20 flex items-center px-6 sticky top-0 z-30">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2.5 rounded-xl hover:bg-gray-100 transition-colors lg:hidden"
                    >
                        <Menu size={22} className="text-gray-600" />
                    </button>
                    <div className="flex-1 flex items-center justify-between ml-2 lg:ml-0">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-800">
                                Stackly
                            </h2>
                            <p className="text-sm text-gray-500 hidden sm:block">
                                Welcome back, Admin Platform.
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="p-2.5 rounded-xl hover:bg-gray-100 transition-colors relative">
                                <Bell size={20} className="text-gray-600" />
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-violet-500 rounded-full ring-2 ring-white"></span>
                            </button>
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-400 flex items-center justify-center shadow-lg shadow-violet-500/25 cursor-pointer hover:shadow-violet-500/40 transition-all">
                                <User className="w-5 h-5 text-white" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default Layout
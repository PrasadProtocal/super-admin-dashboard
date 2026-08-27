import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, Building2, Briefcase, MapPin, Calendar, Shield, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { useUser } from '../hooks/useUsers'

const UserDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>()
    const { data: user, isLoading, isError } = useUser(id || null)

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 bg-violet-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                        <div className="relative w-16 h-16 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-500 font-medium">Loading user details...</p>
                </div>
            </div>
        )
    }

    if (isError || !user) {
        return (
            <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-red-50 mb-6">
                    <span className="text-4xl">🔍</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">User not found</h3>
                <p className="text-gray-500 mb-6">The user you're looking for doesn't exist or has been removed.</p>
                <Link to="/users" className="btn-primary inline-flex items-center gap-2">
                    <ArrowLeft size={16} />
                    Back to Users
                </Link>
            </div>
        )
    }

    const StatusIcon = {
        active: CheckCircle,
        inactive: XCircle,
        suspended: AlertCircle,
    }[user.status]

    const StatusColor = {
        active: 'text-emerald-600 bg-emerald-50 border-emerald-200',
        inactive: 'text-red-600 bg-red-50 border-red-200',
        suspended: 'text-amber-600 bg-amber-50 border-amber-200',
    }[user.status]

    return (
        <div>
            <Link to="/users" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors">
                <ArrowLeft size={18} />
                Back to Users
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* User Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="card">
                        <div className="flex flex-col sm:flex-row sm:items-start gap-6">
                            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-violet-400 flex items-center justify-center shadow-xl shadow-violet-500/30 flex-shrink-0">
                                <span className="text-white text-3xl font-bold">
                                    {user.firstName[0]}{user.lastName[0]}
                                </span>
                            </div>
                            <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-3 mb-1">
                                    <h1 className="text-2xl font-bold text-gray-900">
                                        {user.firstName} {user.lastName}
                                    </h1>
                                    <span className={`badge ${StatusColor} flex items-center gap-1.5`}>
                                        <StatusIcon size={12} />
                                        {user.status}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className={`badge ${user.role === 'admin' ? 'badge-admin' :
                                            user.role === 'manager' ? 'badge-manager' : 'badge-user'
                                        }`}>
                                        <Shield size={12} className="inline mr-1" />
                                        {user.role}
                                    </span>
                                    <span className="text-sm text-gray-500">ID: {user.id}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50">
                                <Mail size={18} className="text-violet-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Email</p>
                                    <p className="text-gray-900 font-medium">{user.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50">
                                <Phone size={18} className="text-violet-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Phone</p>
                                    <p className="text-gray-900 font-medium">{user.phone}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50">
                                <Building2 size={18} className="text-violet-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Tenant</p>
                                    <p className="text-gray-900 font-medium">{user.tenantName}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50">
                                <Calendar size={18} className="text-violet-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Joined</p>
                                    <p className="text-gray-900 font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Address */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <MapPin size={18} className="text-violet-500" />
                            Address
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-4 rounded-xl bg-gray-50/50">
                            <p className="text-gray-600">{user.address?.address}</p>
                            <p className="text-gray-600">{user.address?.city}, {user.address?.state} {user.address?.postalCode}</p>
                            <p className="text-gray-600">{user.address?.country}</p>
                        </div>
                    </div>
                </div>

                {/* Company Info */}
                <div className="lg:col-span-1">
                    <div className="card sticky top-24">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Briefcase size={18} className="text-violet-500" />
                            Company Details
                        </h3>
                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-gradient-to-br from-violet-50 to-violet-100/50">
                                <p className="text-xs text-gray-500 font-medium">Organization</p>
                                <p className="text-gray-900 font-semibold text-lg">{user.company?.name}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-gray-50/50">
                                <p className="text-xs text-gray-500 font-medium">Position</p>
                                <p className="text-gray-900 font-medium">{user.company?.title}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-gray-50/50">
                                <p className="text-xs text-gray-500 font-medium">Department</p>
                                <p className="text-gray-900 font-medium">{user.company?.department}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserDetails
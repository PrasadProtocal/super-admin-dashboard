import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Users, Calendar, Phone, Mail, MapPin, CreditCard, Activity } from 'lucide-react'
import { useTenant, useTenantUsers } from '../hooks/useTenants'

const TenantDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>()
    const { data: tenant, isLoading: tenantLoading, isError: tenantError } = useTenant(id || null)
    const { data: users, isLoading: usersLoading } = useTenantUsers(id || null)

    if (tenantLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 bg-violet-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                        <div className="relative w-16 h-16 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-500 font-medium">Loading tenant details...</p>
                </div>
            </div>
        )
    }

    if (tenantError || !tenant) {
        return (
            <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-red-50 mb-6">
                    <span className="text-4xl">🔍</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Tenant not found</h3>
                <p className="text-gray-500 mb-6">The tenant you're looking for doesn't exist or has been removed.</p>
                <Link to="/tenants" className="btn-primary inline-flex items-center gap-2">
                    <ArrowLeft size={16} />
                    Back to Tenants
                </Link>
            </div>
        )
    }

    return (
        <div>
            <Link to="/tenants" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors">
                <ArrowLeft size={18} />
                Back to Tenants
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Tenant Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="card">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h1 className="text-2xl font-bold text-gray-900">{tenant.name}</h1>
                                    <span className={`badge ${tenant.status === 'active' ? 'badge-active' : 'badge-inactive'}`}>
                                        {tenant.status}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500">ID: {tenant.id}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 text-sm font-medium border border-violet-200">
                                    {tenant.plan?.name || 'No Plan'}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50">
                                <Mail size={18} className="text-violet-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Email</p>
                                    <p className="text-gray-900 font-medium">{tenant.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50">
                                <Phone size={18} className="text-violet-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Phone</p>
                                    <p className="text-gray-900 font-medium">{tenant.phone}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50">
                                <Calendar size={18} className="text-violet-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Created</p>
                                    <p className="text-gray-900 font-medium">{new Date(tenant.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/50">
                                <CreditCard size={18} className="text-violet-500" />
                                <div>
                                    <p className="text-xs text-gray-500">Plan</p>
                                    <p className="text-gray-900 font-medium">${tenant.plan?.price}/month</p>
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
                            <p className="text-gray-600">{tenant.address?.address}</p>
                            <p className="text-gray-600">{tenant.address?.city}, {tenant.address?.state} {tenant.address?.postalCode}</p>
                            <p className="text-gray-600">{tenant.address?.country}</p>
                        </div>
                    </div>

                    {/* Tenant Stats */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <Activity size={18} className="text-violet-500" />
                            Statistics
                        </h3>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-violet-50 to-violet-100/50">
                                <p className="text-2xl font-bold text-violet-700">{tenant.stats?.totalUsers || 0}</p>
                                <p className="text-xs text-gray-500 font-medium">Total Users</p>
                            </div>
                            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50">
                                <p className="text-2xl font-bold text-emerald-700">{tenant.stats?.activeUsers || 0}</p>
                                <p className="text-xs text-gray-500 font-medium">Active Users</p>
                            </div>
                            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50">
                                <p className="text-2xl font-bold text-blue-700">{tenant.stats?.storageUsed || '0GB'}</p>
                                <p className="text-xs text-gray-500 font-medium">Storage Used</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tenant Users */}
                <div className="lg:col-span-1">
                    <div className="card sticky top-24">
                        <div className="flex items-center gap-2 mb-4">
                            <Users size={20} className="text-violet-500" />
                            <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
                            <span className="ml-auto text-sm text-gray-400 bg-gray-100 px-2 py-0.5 rounded-lg">
                                {users?.length || 0}
                            </span>
                        </div>
                        {usersLoading ? (
                            <div className="flex justify-center py-8">
                                <div className="w-8 h-8 border-3 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
                            </div>
                        ) : users && users.length > 0 ? (
                            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                                {users.map((user) => (
                                    <div key={user.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-400 flex items-center justify-center shadow-lg shadow-violet-500/20 flex-shrink-0">
                                            <span className="text-white text-sm font-bold">
                                                {user.firstName[0]}{user.lastName[0]}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                {user.firstName} {user.lastName}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                        </div>
                                        <span className={`badge text-xs ${user.status === 'active' ? 'badge-active' :
                                                user.status === 'suspended' ? 'badge-suspended' : 'badge-inactive'
                                            }`}>
                                            {user.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                                    <Users size={20} className="text-gray-400" />
                                </div>
                                <p className="text-gray-500 text-sm">No team members yet</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TenantDetails
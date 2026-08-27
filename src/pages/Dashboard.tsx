import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Building2, Users, CheckCircle, XCircle, RefreshCw, TrendingUp, Activity, Clock } from 'lucide-react'
import { apiClient } from '../api/client'

const Dashboard: React.FC = () => {
    const { data, isLoading, isError, refetch, isFetching } = useQuery({
        queryKey: ['dashboardStats'],
        queryFn: apiClient.getDashboardStats,
    })

    const stats = [
        {
            label: 'Total Tenants',
            value: data?.totalTenants ?? 0,
            icon: Building2,
            gradient: 'from-violet-500 to-violet-400',
            bg: 'bg-violet-50',
            border: 'border-violet-100'
        },
        {
            label: 'Total Users',
            value: data?.totalUsers ?? 0,
            icon: Users,
            gradient: 'from-emerald-500 to-emerald-400',
            bg: 'bg-emerald-50',
            border: 'border-emerald-100'
        },
        {
            label: 'Active Tenants',
            value: data?.activeTenants ?? 0,
            icon: CheckCircle,
            gradient: 'from-blue-500 to-blue-400',
            bg: 'bg-blue-50',
            border: 'border-blue-100'
        },
        {
            label: 'Inactive Tenants',
            value: data?.inactiveTenants ?? 0,
            icon: XCircle,
            gradient: 'from-rose-500 to-rose-400',
            bg: 'bg-rose-50',
            border: 'border-rose-100'
        },
    ]

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center">
                    <div className="relative w-20 h-20 mx-auto mb-6">
                        <div className="absolute inset-0 bg-violet-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                        <div className="relative w-20 h-20 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-500 font-medium">Loading dashboard...</p>
                    <p className="text-sm text-gray-400">Please wait while we fetch your data</p>
                </div>
            </div>
        )
    }

    if (isError) {
        return (
            <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-red-50 mb-6">
                    <span className="text-4xl">⚠️</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Failed to load dashboard</h3>
                <p className="text-gray-500 mb-6">Unable to fetch dashboard statistics. Please try again.</p>
                <button onClick={() => refetch()} className="btn-primary">
                    Try Again
                </button>
            </div>
        )
    }

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
                </div>
                <button
                    onClick={() => refetch()}
                    disabled={isFetching}
                    className="btn-secondary flex items-center gap-2"
                >
                    <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
                    {isFetching ? 'Refreshing...' : 'Refresh Data'}
                </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
                {stats.map((stat) => {
                    const Icon = stat.icon
                    return (
                        <div key={stat.label} className="stat-card group hover:scale-[1.02] transition-transform">
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs sm:text-sm font-medium text-gray-500 truncate">{stat.label}</p>
                                    <p className="text-xl sm:text-3xl font-bold text-gray-900 mt-1 sm:mt-2 tracking-tight">
                                        {stat.value.toLocaleString()}
                                    </p>
                                </div>
                                <div className={`stat-icon w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br ${stat.gradient} shadow-lg shadow-${stat.gradient.split(' ')[1]}/20 flex-shrink-0`}>
                                    <Icon size={16} className="sm:w-[22px] sm:h-[22px] text-white" />
                                </div>
                            </div>
                            <div className="mt-2 sm:mt-4 pt-2 sm:pt-4 border-t border-gray-100">
                                <div className="flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs text-gray-400">
                                    <Activity size={12} className="sm:w-[14px] sm:h-[14px]" />
                                    <span className="hidden xs:inline">Updated just now</span>
                                    <span className="xs:hidden">Now</span>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Activity Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Clock size={18} className="text-violet-500" />
                        Recent Activity
                    </h3>
                    <div className="space-y-4">
                        {[
                            { action: 'New tenant registered', time: '2 min ago', type: 'tenant' },
                            { action: 'User status updated', time: '15 min ago', type: 'user' },
                            { action: 'System maintenance completed', time: '1 hour ago', type: 'system' },
                            { action: 'New user added to CloudSphere', time: '2 hours ago', type: 'user' },
                        ].map((activity, i) => (
                            <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50/50 hover:bg-gray-100/50 transition-colors">
                                <div className={`w-2 h-2 rounded-full ${activity.type === 'tenant' ? 'bg-violet-500' :
                                    activity.type === 'user' ? 'bg-emerald-500' : 'bg-blue-500'
                                    }`}></div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-700">{activity.action}</p>
                                    <p className="text-xs text-gray-400">{activity.time}</p>
                                </div>
                                <span className="text-xs text-gray-400">Just now</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <TrendingUp size={18} className="text-violet-500" />
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <button className="p-4 rounded-xl bg-gradient-to-br from-violet-50 to-violet-100/50 border border-violet-200/50 hover:shadow-lg hover:shadow-violet-500/10 transition-all group">
                            <Building2 size={20} className="text-violet-600 mb-2 group-hover:scale-110 transition-transform" />
                            <p className="text-sm font-medium text-gray-700">Add Tenant</p>
                        </button>
                        <button className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all group">
                            <Users size={20} className="text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                            <p className="text-sm font-medium text-gray-700">Add User</p>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Eye, RefreshCw, ChevronLeft, ChevronRight, Users as UsersIcon, Filter } from 'lucide-react'
import { useUsers, useUpdateUserStatus } from '../hooks/useUsers'

const Users: React.FC = () => {
    const [page, setPage] = useState(1)
    const [searchInput, setSearchInput] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [tenantFilter, setTenantFilter] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [showFilters, setShowFilters] = useState(false)
    const limit = 6

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput)
        }, 500)
        return () => clearTimeout(timer)
    }, [searchInput])

    const { data, isLoading, isError, refetch, isFetching } = useUsers(
        page, limit, debouncedSearch, tenantFilter || undefined, statusFilter
    )
    const statusMutation = useUpdateUserStatus()

    const handlePageChange = (newPage: number) => {
        setPage(newPage)
    }

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchInput(e.target.value)
        setPage(1)
    }

    const handleStatusChange = (id: string, currentStatus: 'active' | 'inactive' | 'suspended') => {
        const statuses: ('active' | 'inactive' | 'suspended')[] = ['active', 'inactive', 'suspended']
        const currentIndex = statuses.indexOf(currentStatus)
        const nextStatus = statuses[(currentIndex + 1) % statuses.length]
        statusMutation.mutate({ id, status: nextStatus })
    }

    const clearFilters = () => {
        setSearchInput('')
        setDebouncedSearch('')
        setTenantFilter('')
        setStatusFilter('all')
        setPage(1)
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 bg-violet-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                        <div className="relative w-16 h-16 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-500 font-medium">Loading users...</p>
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
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Failed to load users</h3>
                <p className="text-gray-500 mb-6">Unable to fetch user list. Please try again.</p>
                <button onClick={() => refetch()} className="btn-primary">
                    Try Again
                </button>
            </div>
        )
    }

    const users = data?.data || []
    const totalPages = data?.totalPages || 1

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
                </div>
            </div>

            {/* Filters */}
            <div className="card mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users by name or email..."
                            value={searchInput}
                            onChange={handleSearchChange}
                            className="input-field pl-12"
                        />
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`btn-secondary flex items-center gap-2 px-4 ${showFilters ? 'bg-violet-50 text-violet-600 border-violet-200' : ''
                                }`}
                        >
                            <Filter size={16} />
                            <span className="hidden sm:inline">Filters</span>
                        </button>
                        <button
                            onClick={() => refetch()}
                            disabled={isFetching}
                            className="btn-secondary flex items-center gap-2 px-4"
                        >
                            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                    </div>
                </div>

                {/* Filter Panel */}
                {showFilters && (
                    <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-200">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tenant ID</label>
                            <input
                                type="text"
                                placeholder="Filter by tenant ID"
                                value={tenantFilter}
                                onChange={(e) => {
                                    setTenantFilter(e.target.value)
                                    setPage(1)
                                }}
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value)
                                    setPage(1)
                                }}
                                className="select-field"
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="suspended">Suspended</option>
                            </select>
                        </div>
                        <div className="sm:col-span-2 flex justify-end">
                            <button onClick={clearFilters} className="text-sm text-violet-600 hover:text-violet-700 font-medium">
                                Clear all filters
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500">
                    Showing <span className="font-medium text-gray-700">{users.length}</span> of{' '}
                    <span className="font-medium text-gray-700">{data?.total || 0}</span> users
                </p>
                <span className="text-sm text-gray-400">Page {page} of {totalPages}</span>
            </div>

            {/* User Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.length === 0 ? (
                    <div className="col-span-full text-center py-16">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gray-100 mb-4">
                            <UsersIcon size={24} className="text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">No users found</h3>
                        <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
                    </div>
                ) : (
                    users.map((user) => (
                        <div key={user.id} className="card group hover:border-violet-200 hover:shadow-violet-100/50 transition-all duration-300">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-violet-400 flex items-center justify-center shadow-lg shadow-violet-500/25 flex-shrink-0">
                                    <span className="text-white font-bold text-lg">
                                        {user.firstName[0]}{user.lastName[0]}
                                    </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900">
                                        {user.firstName} {user.lastName}
                                    </h3>
                                    <p className="text-sm text-gray-500 truncate">{user.email}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">{user.tenantName}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 mt-3 flex-wrap">
                                <span className={`badge ${user.role === 'admin' ? 'badge-admin' :
                                    user.role === 'manager' ? 'badge-manager' : 'badge-user'
                                    }`}>
                                    {user.role}
                                </span>
                                <button
                                    onClick={() => handleStatusChange(user.id, user.status)}
                                    disabled={statusMutation.isPending}
                                    className={`badge cursor-pointer transition-all hover:scale-105 ${user.status === 'active' ? 'badge-active' :
                                        user.status === 'suspended' ? 'badge-suspended' : 'badge-inactive'
                                        }`}
                                >
                                    {user.status}
                                </button>
                            </div>

                            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                                <Link
                                    to={`/users/${user.id}`}
                                    className="flex-1 btn-outline flex items-center justify-center gap-2 text-sm py-2"
                                >
                                    <Eye size={16} />
                                    View Details
                                </Link>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-4 mt-6 bg-white rounded-2xl border border-gray-100/80 shadow-lg shadow-gray-100/50">
                    <p className="text-sm text-gray-500 hidden sm:block">
                        Page {page} of {totalPages}
                    </p>
                    <div className="flex gap-2 mx-auto sm:mx-0">
                        <button
                            onClick={() => handlePageChange(page - 1)}
                            disabled={page === 1 || isFetching}
                            className="p-2.5 rounded-xl border-2 border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 hover:border-gray-300 transition-all"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <div className="flex gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum
                                if (totalPages <= 5) {
                                    pageNum = i + 1
                                } else if (page <= 3) {
                                    pageNum = i + 1
                                } else if (page >= totalPages - 2) {
                                    pageNum = totalPages - 4 + i
                                } else {
                                    pageNum = page - 2 + i
                                }
                                if (pageNum < 1 || pageNum > totalPages) return null
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => handlePageChange(pageNum)}
                                        className={`
                      w-10 h-10 rounded-xl font-medium transition-all
                      ${pageNum === page
                                                ? 'bg-gradient-to-r from-violet-600 to-violet-500 text-white shadow-lg shadow-violet-500/30'
                                                : 'hover:bg-gray-100 text-gray-600'
                                            }
                    `}
                                    >
                                        {pageNum}
                                    </button>
                                )
                            })}
                        </div>
                        <button
                            onClick={() => handlePageChange(page + 1)}
                            disabled={page === totalPages || isFetching}
                            className="p-2.5 rounded-xl border-2 border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 hover:border-gray-300 transition-all"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                    <p className="text-sm text-gray-400 hidden sm:block">
                        {data?.total || 0} total
                    </p>
                </div>
            )}
        </div>
    )
}

export default Users
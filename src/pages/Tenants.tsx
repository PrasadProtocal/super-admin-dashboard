import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
    Plus,
    Search,
    Eye,
    Edit,
    Trash2,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Building2,
    Users as UsersIcon,
    Calendar
} from 'lucide-react'
import { useTenants, useDeleteTenant, useUpdateTenantStatus } from '../hooks/useTenants'
import type { Tenant } from '../types'
import TenantForm from '../components/TenantForm'

const Tenants: React.FC = () => {
    const [page, setPage] = useState(1)
    const [searchInput, setSearchInput] = useState('')
    const [status, setStatus] = useState('all')
    const [showForm, setShowForm] = useState(false)
    const [editingTenant, setEditingTenant] = useState<Tenant | null>(null)
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
    const [_showFilters, _setShowFilters] = useState(false)
    const limit = 6

    // Debounce search - only update after user stops typing
    const [debouncedSearch, setDebouncedSearch] = useState('')
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchInput)
        }, 500)
        return () => clearTimeout(timer)
    }, [searchInput])

    const queryClient = useQueryClient()
    const { data, isLoading, isError, refetch, isFetching } = useTenants(
        page, limit, debouncedSearch, status
    )
    const deleteMutation = useDeleteTenant()
    const statusMutation = useUpdateTenantStatus()

    const handlePageChange = (newPage: number) => {
        setPage(newPage)
    }

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchInput(e.target.value)
        setPage(1)
    }

    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setStatus(e.target.value)
        setPage(1)
    }

    const handleDelete = (id: string) => {
        setDeleteConfirm(id)
    }

    const confirmDelete = () => {
        if (deleteConfirm) {
            deleteMutation.mutate(deleteConfirm, {
                onSuccess: () => {
                    setDeleteConfirm(null)
                }
            })
        }
    }

    const handleStatusToggle = (id: string, currentStatus: 'active' | 'inactive') => {
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
        statusMutation.mutate({ id, status: newStatus })
    }

    const handleEdit = (tenant: Tenant) => {
        setEditingTenant(tenant)
        setShowForm(true)
    }

    const prefetchTenant = (id: string) => {
        queryClient.prefetchQuery({
            queryKey: ['tenant', id],
            queryFn: () => import('../api/client').then(m => m.apiClient.getTenant(id)),
        })
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 bg-violet-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                        <div className="relative w-16 h-16 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-500 font-medium">Loading tenants...</p>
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
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Failed to load tenants</h3>
                <p className="text-gray-500 mb-6">Unable to fetch tenant list. Please try again.</p>
                <button onClick={() => refetch()} className="btn-primary">
                    Try Again
                </button>
            </div>
        )
    }

    const tenants = data?.data || []
    const totalPages = data?.totalPages || 1

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Tenant Management</h1>
                </div>
                <button
                    onClick={() => {
                        setEditingTenant(null)
                        setShowForm(true)
                    }}
                    className="btn-primary flex items-center gap-2 shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50"
                >
                    <Plus size={18} />
                    Add Tenant
                </button>
            </div>

            {/* Filters */}
            <div className="card mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search tenants by name or email..."
                            value={searchInput}
                            onChange={handleSearchChange}
                            className="input-field pl-12"
                        />
                    </div>
                    <div className="flex gap-3">
                        <div className="relative">
                            <select
                                value={status}
                                onChange={handleStatusChange}
                                className="select-field min-w-[150px]"
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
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
            </div>

            {/* Results count */}
            <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500">
                    Showing <span className="font-medium text-gray-700">{tenants.length}</span> of{' '}
                    <span className="font-medium text-gray-700">{data?.total || 0}</span> tenants
                </p>
                <span className="text-sm text-gray-400">Page {page} of {totalPages}</span>
            </div>

            {/* Tenant Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tenants.length === 0 ? (
                    <div className="col-span-full text-center py-16">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gray-100 mb-4">
                            <Building2 size={24} className="text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">No tenants found</h3>
                        <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
                    </div>
                ) : (
                    tenants.map((tenant) => (
                        <div
                            key={tenant.id}
                            className="card group hover:border-violet-300 hover:shadow-violet-100/50 transition-all duration-300"
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900 text-lg truncate">
                                        {tenant.name}
                                    </h3>
                                    <p className="text-sm text-gray-500 truncate">{tenant.email}</p>
                                </div>
                                <button
                                    onClick={() => handleStatusToggle(tenant.id, tenant.status)}
                                    disabled={statusMutation.isPending}
                                    className={`badge cursor-pointer transition-all hover:scale-105 ${tenant.status === 'active' ? 'badge-active' : 'badge-inactive'
                                        }`}
                                >
                                    {tenant.status}
                                </button>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-500">
                                    <Building2 size={14} className="text-gray-400" />
                                    <span>Plan: {tenant.plan?.name || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-500">
                                    <UsersIcon size={14} className="text-gray-400" />
                                    <span>{tenant.stats?.totalUsers || 0} users</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-500">
                                    <Calendar size={14} className="text-gray-400" />
                                    <span>Created {new Date(tenant.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                                <Link
                                    to={`/tenants/${tenant.id}`}
                                    onMouseEnter={() => prefetchTenant(tenant.id)}
                                    className="flex-1 btn-outline flex items-center justify-center gap-2 text-sm py-2"
                                >
                                    <Eye size={16} />
                                    View
                                </Link>
                                <button
                                    onClick={() => handleEdit(tenant)}
                                    className="p-2.5 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors"
                                    title="Edit"
                                >
                                    <Edit size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(tenant.id)}
                                    className="p-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 size={16} />
                                </button>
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

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">
                                <Trash2 size={24} className="text-red-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Confirm Delete</h3>
                                <p className="text-sm text-gray-500">This action cannot be undone</p>
                            </div>
                        </div>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete this tenant? All associated data will be permanently removed.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                disabled={deleteMutation.isPending}
                                className="btn-danger"
                            >
                                {deleteMutation.isPending ? 'Deleting...' : 'Delete Tenant'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Tenant Form Modal */}
            {showForm && (
                <TenantForm
                    tenant={editingTenant}
                    onClose={() => {
                        setShowForm(false)
                        setEditingTenant(null)
                    }}
                    onSuccess={() => {
                        setShowForm(false)
                        setEditingTenant(null)
                        refetch()
                    }}
                />
            )}
        </div>
    )
}

export default Tenants
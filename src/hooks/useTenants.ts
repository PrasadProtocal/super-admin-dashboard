import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api/client'
import type { Tenant } from '../types'

export const useTenants = (page: number, limit: number, search?: string, status?: string) => {
    return useQuery({
        queryKey: ['tenants', { page, limit, search, status }],
        queryFn: () => apiClient.getTenants(page, limit, search, status),
    })
}

export const useTenant = (id: string | null) => {
    return useQuery({
        queryKey: ['tenant', id],
        queryFn: () => apiClient.getTenant(id!),
        enabled: !!id,
    })
}

export const useTenantUsers = (tenantId: string | null) => {
    return useQuery({
        queryKey: ['tenantUsers', tenantId],
        queryFn: () => apiClient.getTenantUsers(tenantId!),
        enabled: !!tenantId,
    })
}

export const useCreateTenant = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (data: Partial<Tenant>) => apiClient.createTenant(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenants'] })
        },
    })
}

export const useUpdateTenant = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Tenant> }) =>
            apiClient.updateTenant(id, data),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['tenants'] })
            queryClient.setQueryData(['tenant', variables.id], data)
        },
    })
}

export const useDeleteTenant = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => apiClient.deleteTenant(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenants'] })
        },
    })
}

export const useUpdateTenantStatus = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: 'active' | 'inactive' }) =>
            apiClient.updateTenantStatus(id, status),
        onMutate: async ({ id, status }) => {
            await queryClient.cancelQueries({ queryKey: ['tenant', id] })
            const previousTenant = queryClient.getQueryData<Tenant>(['tenant', id])

            queryClient.setQueryData<Tenant>(['tenant', id], (old) => {
                if (!old) return old
                return { ...old, status }
            })

            // Also update in the list
            queryClient.setQueryData(['tenants'], (old: any) => {
                if (!old) return old
                return {
                    ...old,
                    data: old.data.map((t: Tenant) =>
                        t.id === id ? { ...t, status } : t
                    ),
                }
            })

            return { previousTenant }
        },
        onError: (_err, variables, context) => {
            if (context?.previousTenant) {
                queryClient.setQueryData(['tenant', variables.id], context.previousTenant)
                queryClient.setQueryData(['tenants'], (old: any) => {
                    if (!old) return old
                    return {
                        ...old,
                        data: old.data.map((t: Tenant) =>
                            t.id === variables.id ? context.previousTenant : t
                        ),
                    }
                })
            }
        },
        onSettled: (_data, _error, variables) => {
            queryClient.invalidateQueries({ queryKey: ['tenants'] })
            queryClient.invalidateQueries({ queryKey: ['tenant', variables.id] })
        },
    })
}
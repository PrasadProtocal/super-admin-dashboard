import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api/client'
import type { User } from '../types'

export const useUsers = (page: number, limit: number, search?: string, tenantId?: string, status?: string) => {
    return useQuery({
        queryKey: ['users', { page, limit, search, tenantId, status }],
        queryFn: () => apiClient.getUsers(page, limit, search, tenantId, status),
    })
}

export const useUser = (id: string | null) => {
    return useQuery({
        queryKey: ['user', id],
        queryFn: () => apiClient.getUser(id!),
        enabled: !!id,
    })
}

export const useUpdateUserStatus = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: 'active' | 'inactive' | 'suspended' }) =>
            apiClient.updateUserStatus(id, status),
        onMutate: async ({ id, status }) => {
            await queryClient.cancelQueries({ queryKey: ['user', id] })
            const previousUser = queryClient.getQueryData<User>(['user', id])

            queryClient.setQueryData<User>(['user', id], (old) => {
                if (!old) return old
                return { ...old, status }
            })

            queryClient.setQueryData(['users'], (old: any) => {
                if (!old) return old
                return {
                    ...old,
                    data: old.data.map((u: User) =>
                        u.id === id ? { ...u, status } : u
                    ),
                }
            })

            return { previousUser }
        },
        onError: (_err, variables, context) => {
            if (context?.previousUser) {
                queryClient.setQueryData(['user', variables.id], context.previousUser)
                queryClient.setQueryData(['users'], (old: any) => {
                    if (!old) return old
                    return {
                        ...old,
                        data: old.data.map((u: User) =>
                            u.id === variables.id ? context.previousUser : u
                        ),
                    }
                })
            }
        },
        onSettled: (_data, _error, variables) => {
            queryClient.invalidateQueries({ queryKey: ['users'] })
            queryClient.invalidateQueries({ queryKey: ['user', variables.id] })
        },
    })
}
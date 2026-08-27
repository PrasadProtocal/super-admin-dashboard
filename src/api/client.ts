import type { Tenant, User, DashboardStats, PaginatedResponse } from '../types'

// Mock data generator with better data
const generateTenants = (page: number, limit: number, search?: string, status?: string): PaginatedResponse<Tenant> => {
    const companyNames = [
        'CloudSphere', 'DataVault', 'TechNova', 'SkyBridge', 'QuantumLeap',
        'InnoCore', 'Visionary', 'ApexLogic', 'NexusPoint', 'StellarMind',
        'FusionWorks', 'EclipseTech', 'ZenData', 'TitanForge', 'NebulaSoft'
    ]

    const allTenants: Tenant[] = Array.from({ length: 45 }, (_, i) => ({
        id: `tenant-${String(i + 1).padStart(3, '0')}`,
        name: `${companyNames[i % companyNames.length]} ${['Inc', 'LLC', 'Corp', 'Ltd', 'Group'][i % 5]}`,
        email: `${companyNames[i % companyNames.length].toLowerCase()}@example.com`,
        phone: `+1 ${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
        status: i % 4 === 0 ? 'inactive' : 'active',
        plan: {
            id: `plan-${i % 3 + 1}`,
            name: ['Starter', 'Professional', 'Enterprise'][i % 3],
            price: [49, 149, 499][i % 3],
            features: ['API Access', 'Analytics', 'Support'].slice(0, i % 3 + 2),
        },
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
        address: {
            address: `${Math.floor(Math.random() * 999 + 1)} ${['Main', 'Oak', 'Pine', 'Maple', 'Cedar'][i % 5]} St`,
            city: ['San Francisco', 'New York', 'Austin', 'Seattle', 'Boston'][i % 5],
            state: ['CA', 'NY', 'TX', 'WA', 'MA'][i % 5],
            postalCode: `${Math.floor(Math.random() * 90000 + 10000)}`,
            country: 'USA',
        },
        userIds: Array.from({ length: Math.floor(Math.random() * 15 + 1) }, (_, j) => `user-${i * 15 + j + 1}`),
        stats: {
            totalUsers: Math.floor(Math.random() * 15 + 1),
            activeUsers: Math.floor(Math.random() * 12 + 1),
            storageUsed: `${Math.floor(Math.random() * 500 + 50)}GB`,
        },
    }))

    let filtered = allTenants
    if (search?.trim()) {
        const searchLower = search.toLowerCase().trim()
        filtered = filtered.filter(t =>
            t.name.toLowerCase().includes(searchLower) ||
            t.email.toLowerCase().includes(searchLower)
        )
    }
    if (status && status !== 'all') {
        filtered = filtered.filter(t => t.status === status)
    }

    const start = (page - 1) * limit
    const end = start + limit
    const paginatedData = filtered.slice(start, end)

    return {
        data: paginatedData,
        total: filtered.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    }
}

const generateUsers = (page: number, limit: number, search?: string, tenantId?: string, status?: string): PaginatedResponse<User> => {
    const firstNames = ['James', 'Emma', 'Michael', 'Sophia', 'William', 'Olivia', 'Alexander', 'Ava', 'Daniel', 'Isabella']
    const lastNames = ['Chen', 'Patel', 'Kim', 'Williams', 'Rodriguez', 'Thompson', 'Nguyen', 'Martinez', 'Anderson', 'Taylor']

    const allUsers: User[] = Array.from({ length: 80 }, (_, i) => ({
        id: `user-${String(i + 1).padStart(3, '0')}`,
        firstName: firstNames[i % firstNames.length],
        lastName: lastNames[i % lastNames.length],
        email: `${firstNames[i % firstNames.length].toLowerCase()}.${lastNames[i % lastNames.length].toLowerCase()}@example.com`,
        phone: `+1 ${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
        role: ['admin', 'manager', 'user'][i % 3] as 'admin' | 'manager' | 'user',
        status: ['active', 'active', 'active', 'inactive', 'suspended'][i % 5] as 'active' | 'inactive' | 'suspended',
        tenantId: `tenant-${String(Math.floor(i / 8) + 1).padStart(3, '0')}`,
        tenantName: `Company ${Math.floor(i / 8) + 1}`,
        address: {
            address: `${Math.floor(Math.random() * 999 + 1)} ${['Elm', 'Cedar', 'Birch', 'Aspen', 'Willow'][i % 5]} Ave`,
            city: ['San Francisco', 'New York', 'Austin', 'Seattle', 'Boston'][i % 5],
            state: ['CA', 'NY', 'TX', 'WA', 'MA'][i % 5],
            postalCode: `${Math.floor(Math.random() * 90000 + 10000)}`,
            country: 'USA',
        },
        company: {
            name: `Tech Corp ${Math.floor(i / 8) + 1}`,
            title: ['Software Engineer', 'Product Manager', 'UX Designer', 'Data Analyst'][i % 4],
            department: ['Engineering', 'Product', 'Design', 'Analytics'][i % 4],
        },
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
        profilePicture: undefined,
    }))

    let filtered = allUsers
    if (search?.trim()) {
        const searchLower = search.toLowerCase().trim()
        filtered = filtered.filter(u =>
            u.firstName.toLowerCase().includes(searchLower) ||
            u.lastName.toLowerCase().includes(searchLower) ||
            u.email.toLowerCase().includes(searchLower)
        )
    }
    if (tenantId) {
        filtered = filtered.filter(u => u.tenantId === tenantId)
    }
    if (status && status !== 'all') {
        filtered = filtered.filter(u => u.status === status)
    }

    const start = (page - 1) * limit
    const end = start + limit
    const paginatedData = filtered.slice(start, end)

    return {
        data: paginatedData,
        total: filtered.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    }
}

export const apiClient = {
    getDashboardStats: async (): Promise<DashboardStats> => {
        await new Promise(resolve => setTimeout(resolve, 400))
        const tenants = generateTenants(1, 100)
        const users = generateUsers(1, 100)
        return {
            totalTenants: tenants.total,
            totalUsers: users.total,
            activeTenants: tenants.data.filter(t => t.status === 'active').length,
            inactiveTenants: tenants.data.filter(t => t.status === 'inactive').length,
        }
    },

    getTenants: async (page: number, limit: number, search?: string, status?: string): Promise<PaginatedResponse<Tenant>> => {
        await new Promise(resolve => setTimeout(resolve, 500))
        return generateTenants(page, limit, search, status)
    },

    getTenant: async (id: string): Promise<Tenant> => {
        await new Promise(resolve => setTimeout(resolve, 300))
        const tenants = generateTenants(1, 100)
        const tenant = tenants.data.find(t => t.id === id)
        if (!tenant) throw new Error('Tenant not found')
        return tenant
    },

    getTenantUsers: async (tenantId: string): Promise<User[]> => {
        await new Promise(resolve => setTimeout(resolve, 300))
        const users = generateUsers(1, 100)
        return users.data.filter(u => u.tenantId === tenantId)
    },

    createTenant: async (data: Partial<Tenant>): Promise<Tenant> => {
        await new Promise(resolve => setTimeout(resolve, 800))
        return {
            id: `tenant-${String(Date.now()).slice(-4)}`,
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || '',
            status: data.status || 'active',
            plan: data.plan || { id: 'plan-1', name: 'Starter', price: 49, features: [] },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            address: data.address || { address: '', city: '', state: '', postalCode: '', country: '' },
            userIds: [],
            stats: { totalUsers: 0, activeUsers: 0, storageUsed: '0GB' },
        }
    },

    updateTenant: async (id: string, data: Partial<Tenant>): Promise<Tenant> => {
        await new Promise(resolve => setTimeout(resolve, 600))
        const tenants = generateTenants(1, 100)
        const tenant = tenants.data.find(t => t.id === id)
        if (!tenant) throw new Error('Tenant not found')
        return { ...tenant, ...data, updatedAt: new Date().toISOString() }
    },

    deleteTenant: async (_id: string): Promise<void> => {
        await new Promise(resolve => setTimeout(resolve, 500))
    },

    updateTenantStatus: async (id: string, status: 'active' | 'inactive'): Promise<Tenant> => {
        await new Promise(resolve => setTimeout(resolve, 600))
        const tenants = generateTenants(1, 100)
        const tenant = tenants.data.find(t => t.id === id)
        if (!tenant) throw new Error('Tenant not found')
        return { ...tenant, status, updatedAt: new Date().toISOString() }
    },

    getUsers: async (page: number, limit: number, search?: string, tenantId?: string, status?: string): Promise<PaginatedResponse<User>> => {
        await new Promise(resolve => setTimeout(resolve, 500))
        return generateUsers(page, limit, search, tenantId, status)
    },

    getUser: async (id: string): Promise<User> => {
        await new Promise(resolve => setTimeout(resolve, 300))
        const users = generateUsers(1, 100)
        const user = users.data.find(u => u.id === id)
        if (!user) throw new Error('User not found')
        return user
    },

    updateUserStatus: async (id: string, status: 'active' | 'inactive' | 'suspended'): Promise<User> => {
        await new Promise(resolve => setTimeout(resolve, 600))
        const users = generateUsers(1, 100)
        const user = users.data.find(u => u.id === id)
        if (!user) throw new Error('User not found')
        return { ...user, status, updatedAt: new Date().toISOString() }
    },
}
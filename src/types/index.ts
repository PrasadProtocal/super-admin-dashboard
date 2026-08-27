export interface Address {
    address: string
    city: string
    state: string
    postalCode: string
    country: string
}

export interface Company {
    name: string
    title: string
    department: string
}

export interface Plan {
    id: string
    name: string
    price: number
    features: string[]
}

export interface Tenant {
    id: string
    name: string
    email: string
    phone: string
    status: 'active' | 'inactive'
    plan: Plan
    createdAt: string
    updatedAt: string
    address: Address
    userIds: string[]
    stats: {
        totalUsers: number
        activeUsers: number
        storageUsed: string
    }
}

export interface User {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string
    role: 'admin' | 'manager' | 'user'
    status: 'active' | 'inactive' | 'suspended'
    tenantId: string
    tenantName: string
    address: Address
    company: Company
    createdAt: string
    updatedAt: string
    profilePicture?: string
}

export interface TenantUser {
    id: string
    userId: string
    tenantId: string
    role: string
    joinedAt: string
    user: User
}

export interface ApiResponse<T> {
    data: T
    message: string
    success: boolean
}

export interface PaginatedResponse<T> {
    data: T[]
    total: number
    page: number
    limit: number
    totalPages: number
}

export interface DashboardStats {
    totalTenants: number
    totalUsers: number
    activeTenants: number
    inactiveTenants: number
}
import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X } from 'lucide-react'
import { useCreateTenant, useUpdateTenant } from '../hooks/useTenants'
import type { Tenant } from '../types'

const tenantSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(10, 'Phone must be at least 10 characters'),
    status: z.enum(['active', 'inactive']),
    plan: z.object({
        id: z.string(),
        name: z.string(),
        price: z.number(),
        features: z.array(z.string()),
    }),
    address: z.object({
        address: z.string().min(5, 'Address is required'),
        city: z.string().min(2, 'City is required'),
        state: z.string().min(2, 'State is required'),
        postalCode: z.string().min(4, 'Postal code is required'),
        country: z.string().min(2, 'Country is required'),
    }),
})

type TenantFormData = z.infer<typeof tenantSchema>

interface TenantFormProps {
    tenant?: Tenant | null
    onClose: () => void
    onSuccess: () => void
}

const plans = [
    { id: 'plan-1', name: 'Basic', price: 29, features: ['Feature 1', 'Feature 2'] },
    { id: 'plan-2', name: 'Pro', price: 99, features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4'] },
    { id: 'plan-3', name: 'Enterprise', price: 299, features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4', 'Feature 5'] },
]

const TenantForm: React.FC<TenantFormProps> = ({ tenant, onClose, onSuccess }) => {
    const createMutation = useCreateTenant()
    const updateMutation = useUpdateTenant()
    const isEditing = !!tenant

    const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<TenantFormData>({
        resolver: zodResolver(tenantSchema),
        defaultValues: tenant ? {
            name: tenant.name,
            email: tenant.email,
            phone: tenant.phone,
            status: tenant.status,
            plan: tenant.plan,
            address: tenant.address,
        } : {
            name: '',
            email: '',
            phone: '',
            status: 'active',
            plan: plans[0],
            address: {
                address: '',
                city: '',
                state: '',
                postalCode: '',
                country: '',
            },
        },
    })

    const selectedPlan = watch('plan')

    const onSubmit = async (data: TenantFormData) => {
        try {
            if (isEditing && tenant) {
                await updateMutation.mutateAsync({ id: tenant.id, data })
            } else {
                await createMutation.mutateAsync(data)
            }
            onSuccess()
        } catch (error) {
            console.error('Failed to save tenant:', error)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-gray-900">
                        {isEditing ? 'Edit Tenant' : 'Add Tenant'}
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tenant Name *</label>
                            <input
                                {...register('name')}
                                className="input-field"
                                placeholder="Enter tenant name"
                            />
                            {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                            <input
                                {...register('email')}
                                type="email"
                                className="input-field"
                                placeholder="Enter email"
                            />
                            {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                            <input
                                {...register('phone')}
                                className="input-field"
                                placeholder="Enter phone number"
                            />
                            {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <select {...register('status')} className="select-field">
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                            {errors.status && <p className="text-sm text-red-600 mt-1">{errors.status.message}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Plan</label>
                        <div className="grid grid-cols-3 gap-2">
                            {plans.map((plan) => (
                                <button
                                    key={plan.id}
                                    type="button"
                                    onClick={() => setValue('plan', plan)}
                                    className={`
                    p-2 rounded-lg border-2 text-center transition-colors
                    ${selectedPlan?.id === plan.id
                                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                                            : 'border-gray-200 hover:border-gray-300'
                                        }
                  `}
                                >
                                    <p className="text-sm font-semibold">{plan.name}</p>
                                    <p className="text-sm text-gray-500">${plan.price}/mo</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Address Information</h4>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                                <input
                                    {...register('address.address')}
                                    className="input-field"
                                    placeholder="Street address"
                                />
                                {errors.address?.address && <p className="text-sm text-red-600 mt-1">{errors.address.address.message}</p>}
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                                    <input {...register('address.city')} className="input-field" placeholder="City" />
                                    {errors.address?.city && <p className="text-sm text-red-600 mt-1">{errors.address.city.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                                    <input {...register('address.state')} className="input-field" placeholder="State" />
                                    {errors.address?.state && <p className="text-sm text-red-600 mt-1">{errors.address.state.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code *</label>
                                    <input {...register('address.postalCode')} className="input-field" placeholder="Postal code" />
                                    {errors.address?.postalCode && <p className="text-sm text-red-600 mt-1">{errors.address.postalCode.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                                    <input {...register('address.country')} className="input-field" placeholder="Country" />
                                    {errors.address?.country && <p className="text-sm text-red-600 mt-1">{errors.address.country.message}</p>}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                        <button type="button" onClick={onClose} className="btn-secondary">
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} className="btn-primary">
                            {isSubmitting ? 'Saving...' : (isEditing ? 'Update' : 'Create')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default TenantForm
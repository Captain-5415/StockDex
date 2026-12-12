
import { useEffect, useState } from 'react'
import { X, Save, Building2, MapPin, CreditCard, FileText } from 'lucide-react'

const initialForm = {
    vendorName: '',
    contactPerson: '',
    email: '',
    phone: '',
    alternatePhone: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    gstNumber: '',
    paymentTerms: 'Net 30',
    status: 'active',
    notes: '',
}

const getInitialForm = (vendor) => {
    if (!vendor) return initialForm

    return {
        ...initialForm,
        ...vendor,
        vendorName: vendor.vendorName || '',
        contactPerson: vendor.contactPerson || '',
        email: vendor.email || '',
        phone: vendor.phone || '',
        alternatePhone: vendor.alternatePhone || '',
        address: vendor.address || '',
        city: vendor.city || '',
        state: vendor.state || '',
        country: vendor.country || 'India',
        pincode: vendor.pincode || '',
        gstNumber: vendor.gstNumber || '',
        paymentTerms: vendor.paymentTerms || 'Net 30',
        status: vendor.status || 'active',
        notes: vendor.notes || '',
    }
}

const VendorForm = ({
    open,
    vendor,
    onClose,
    onSubmit,
    saving = false,
}) => {
    const [formData, setFormData] = useState(() => getInitialForm(vendor))
    const [errors, setErrors] = useState({})

    const isEditing = Boolean(vendor?._id)

    useEffect(() => {
        if (!open) return undefined

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !saving) onClose()
        }

        document.addEventListener('keydown', handleEscape)
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', handleEscape)
            document.body.style.overflow = ''
        }
    }, [open, saving, onClose])

    if (!open) return null

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData((previous) => ({
            ...previous,
            [name]: name === 'gstNumber' ? value.toUpperCase() : value,
        }))

        setErrors((previous) => ({
            ...previous,
            [name]: '',
        }))
    }

    const validate = () => {
        const newErrors = {}

        if (!formData.vendorName.trim()) {
            newErrors.vendorName = 'Vendor name is required.'
        } else if (formData.vendorName.trim().length < 2) {
            newErrors.vendorName = 'Vendor name must be at least 2 characters.'
        } else if (formData.vendorName.trim().length > 100) {
            newErrors.vendorName = 'Vendor name cannot exceed 100 characters.'
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone number is required.'
        } else if (formData.phone.trim().length > 20) {
            newErrors.phone = 'Phone number cannot exceed 20 characters.'
        }

        if (formData.email.trim()) {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

            if (!emailPattern.test(formData.email.trim())) {
                newErrors.email = 'Enter a valid email address.'
            } else if (formData.email.trim().length > 100) {
                newErrors.email = 'Email cannot exceed 100 characters.'
            }
        }

        if (formData.contactPerson.length > 100) {
            newErrors.contactPerson = 'Contact person cannot exceed 100 characters.'
        }

        if (formData.alternatePhone.length > 20) {
            newErrors.alternatePhone = 'Alternate phone cannot exceed 20 characters.'
        }

        if (formData.address.length > 300) {
            newErrors.address = 'Address cannot exceed 300 characters.'
        }

        if (formData.city.length > 50) {
            newErrors.city = 'City cannot exceed 50 characters.'
        }

        if (formData.state.length > 50) {
            newErrors.state = 'State cannot exceed 50 characters.'
        }

        if (formData.country.length > 50) {
            newErrors.country = 'Country cannot exceed 50 characters.'
        }

        if (formData.pincode.length > 10) {
            newErrors.pincode = 'Pincode cannot exceed 10 characters.'
        }

        if (formData.gstNumber.length > 15) {
            newErrors.gstNumber = 'GST number cannot exceed 15 characters.'
        }

        if (formData.paymentTerms.length > 100) {
            newErrors.paymentTerms = 'Payment terms cannot exceed 100 characters.'
        }

        if (formData.notes.length > 500) {
            newErrors.notes = 'Notes cannot exceed 500 characters.'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!validate()) return

        const cleanedData = Object.fromEntries(
            Object.entries(formData).map(([key, value]) => [
                key,
                typeof value === 'string' ? value.trim() : value,
            ])
        )

        await onSubmit(cleanedData)
    }

    const inputClass = (field) =>
        `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors ${errors[field]
            ? 'border-red-500'
            : 'border-[var(--color-border)]'
        } bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)]`

    const labelClass = 'mb-1.5 block text-sm font-medium text-[var(--color-text-secondary)]'

    const renderInput = (label, name, options = {}) => (
        <div className={options.full ? 'md:col-span-2' : ''}>
            <label className={labelClass} htmlFor={`vendor-${name}`}>
                {label}
                {options.required && <span className="ml-1 text-red-500">*</span>}
            </label>
            <input
                id={`vendor-${name}`}
                name={name}
                type={options.type || 'text'}
                value={formData[name]}
                onChange={handleChange}
                placeholder={options.placeholder || `Enter ${label.toLowerCase()}`}
                maxLength={options.maxLength}
                required={options.required}
                className={inputClass(name)}
            />
            {errors[name] && (
                <p className="mt-1 text-xs text-red-500">{errors[name]}</p>
            )}
        </div>
    )

    const sectionTitle = (Icon, title) => (
        <div className="mb-4 flex items-center gap-2 border-b border-[var(--color-border)] pb-3">
            <Icon size={17} className="text-[var(--color-primary)]" />
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                {title}
            </h3>
        </div>
    )

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end bg-black/50"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) onClose()
            }}
        >
            <div className="flex h-full w-full max-w-2xl flex-col bg-[var(--color-surface)] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
                    <div>
                        <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                            {isEditing ? 'Edit Vendor' : 'Add New Vendor'}
                        </h2>
                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {isEditing
                                ? 'Update vendor information.'
                                : 'Enter the vendor details below.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                        aria-label="Close form"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                    <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
                        <section>
                            {sectionTitle(Building2, 'Basic Information')}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {renderInput('Vendor Name', 'vendorName', {
                                    required: true,
                                    maxLength: 100,
                                })}
                                {renderInput('Contact Person', 'contactPerson', {
                                    maxLength: 100,
                                })}
                                {renderInput('Phone Number', 'phone', {
                                    required: true,
                                    maxLength: 20,
                                })}
                                {renderInput('Alternate Phone', 'alternatePhone', {
                                    maxLength: 20,
                                })}
                                {renderInput('Email Address', 'email', {
                                    type: 'email',
                                    maxLength: 100,
                                })}
                            </div>
                        </section>

                        <section>
                            {sectionTitle(MapPin, 'Address Details')}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {renderInput('Address', 'address', {
                                    full: true,
                                    maxLength: 300,
                                })}
                                {renderInput('City', 'city', { maxLength: 50 })}
                                {renderInput('State', 'state', { maxLength: 50 })}
                                {renderInput('Country', 'country', { maxLength: 50 })}
                                {renderInput('Pincode', 'pincode', { maxLength: 10 })}
                            </div>
                        </section>

                        <section>
                            {sectionTitle(CreditCard, 'Business & Payment Details')}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {renderInput('GST Number', 'gstNumber', {
                                    maxLength: 15,
                                })}
                                {renderInput('Payment Terms', 'paymentTerms', {
                                    maxLength: 100,
                                    placeholder: 'e.g. Net 30',
                                })}

                                <div>
                                    <label className={labelClass} htmlFor="vendor-status">
                                        Vendor Status
                                    </label>
                                    <select
                                        id="vendor-status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className={inputClass('status')}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>
                        </section>

                        <section>
                            {sectionTitle(FileText, 'Additional Notes')}
                            <label className={labelClass} htmlFor="vendor-notes">
                                Notes
                            </label>
                            <textarea
                                id="vendor-notes"
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                rows={4}
                                maxLength={500}
                                placeholder="Add any additional information about this vendor..."
                                className={inputClass('notes')}
                            />
                            {errors.notes && (
                                <p className="mt-1 text-xs text-red-500">{errors.notes}</p>
                            )}
                            <p className="mt-1 text-right text-xs text-[var(--color-text-muted)]">
                                {formData.notes.length}/500
                            </p>
                        </section>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[var(--color-border)] px-6 py-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={16} />
                            {saving
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Vendor'
                                    : 'Save Vendor'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default VendorForm

import {
    X,
    Building2,
    Pencil,
    UserRound,
    MapPin,
    CreditCard,
    FileText,
    CalendarDays,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'

const formatDate = (value) => {
    if (!value) return 'Not available'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return 'Not available'

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

const DetailItem = ({ label, value }) => (
    <div className="space-y-1">
        <p className="text-xs font-medium text-[var(--color-text-muted)]">
            {label}
        </p>
        <p className="break-words text-sm font-medium text-[var(--color-text-primary)]">
            {value || '—'}
        </p>
    </div>
)

function VendorDetails({ open, vendor, onClose, onEdit }) {
    const { user } = useAuth()

    if (!open || !vendor) return null

    const status = vendor.status || 'active'

    const fullAddress = [
        vendor.address,
        vendor.city,
        vendor.state,
        vendor.country,
        vendor.pincode,
    ].filter(Boolean).join(', ')

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close vendor details"
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="vendor-details-title"
                className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
            >
                {/* Header */}
                <header className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <Building2 size={22} />
                        </div>

                        <div>
                            <h2
                                id="vendor-details-title"
                                className="text-lg font-semibold text-[var(--color-text-primary)]"
                            >
                                Vendor Details
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                View complete vendor information.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                    >
                        <X size={20} />
                    </button>
                </header>

                {/* Content */}
                <div className="flex-1 space-y-7 overflow-y-auto px-5 py-6 sm:px-7">

                    {/* Vendor Overview */}
                    <section className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] p-4 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                            <Building2 size={36} />
                        </div>

                        <div className="min-w-0 flex-1 space-y-2">
                            <h3 className="text-xl font-bold text-[var(--color-text-primary)]">
                                {vendor.vendorName}
                            </h3>

                            <p className="text-sm text-[var(--color-text-secondary)]">
                                Contact: {vendor.contactPerson || 'Not provided'}
                            </p>

                            <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status === 'active'
                                        ? 'bg-green-500/10 text-green-600'
                                        : 'bg-gray-500/10 text-gray-500'
                                    }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                        </div>
                    </section>

                    {/* Basic Information */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <UserRound
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Basic Information
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem label="Vendor Name" value={vendor.vendorName} />
                            <DetailItem label="Contact Person" value={vendor.contactPerson} />
                            <DetailItem label="Phone Number" value={vendor.phone} />
                            <DetailItem label="Alternate Phone" value={vendor.alternatePhone} />
                            <DetailItem label="Email Address" value={vendor.email} />
                        </div>
                    </section>

                    {/* Address Details */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <MapPin
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Address Details
                            </h3>
                        </div>

                        <div className="space-y-4 rounded-xl border border-[var(--color-border)] p-4">
                            <DetailItem
                                label="Complete Address"
                                value={fullAddress}
                            />

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <DetailItem label="City" value={vendor.city} />
                                <DetailItem label="State" value={vendor.state} />
                                <DetailItem label="Country" value={vendor.country} />
                                <DetailItem label="Pincode" value={vendor.pincode} />
                            </div>
                        </div>
                    </section>

                    {/* Business & Payment */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <CreditCard
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Business & Payment Details
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem label="GST Number" value={vendor.gstNumber} />
                            <DetailItem label="Payment Terms" value={vendor.paymentTerms} />
                            <DetailItem label="Vendor Status" value={status} />
                        </div>
                    </section>

                    {/* Additional Notes */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <FileText
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Additional Notes
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--color-text-secondary)]">
                                {vendor.notes || 'No additional notes available.'}
                            </p>
                        </div>
                    </section>

                    {/* Record Information */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <CalendarDays
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Record Information
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem
                                label="Created On"
                                value={formatDate(vendor.createdAt)}
                            />
                            <DetailItem
                                label="Last Updated"
                                value={formatDate(vendor.updatedAt)}
                            />
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <footer className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                    >
                        Close
                    </button>

                    {['admin', 'manager'].includes(user?.role) && (
                        <button
                            type="button"
                            onClick={() => onEdit?.(vendor)}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                        >
                            <Pencil size={17} />
                            Edit Vendor
                        </button>
                    )}
                </footer>
            </section>
        </div>
    )
}

export default VendorDetails

import {
    X,
    Package,
    Pencil,
    IndianRupee,
    CalendarDays,
    Info,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'

const formatCurrency = (value) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`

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

function ProductDetails({ open, product, onClose, onEdit }) {

    const { user } = useAuth()
    
    if (!open || !product) return null

    const category =
        typeof product.category === 'object'
            ? product.category?.name
            : product.category

    const status = product.status || 'active'


    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close product details"
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-details-title"
                className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
            >
                {/* Header */}
                <header className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <Package size={22} />
                        </div>

                        <div>
                            <h2
                                id="product-details-title"
                                className="text-lg font-semibold text-[var(--color-text-primary)]"
                            >
                                Product Details
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                View complete product information.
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

                    {/* Product overview */}
                    <section className="flex flex-col gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:flex-row sm:items-center">
                        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--color-surface-secondary)]">
                            {product.imageUrl ? (
                                <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                    onError={(event) => {
                                        event.currentTarget.style.display = 'none'
                                    }}
                                />
                            ) : (
                                <Package
                                    size={40}
                                    className="text-[var(--color-text-muted)]"
                                />
                            )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-2">
                            <h3 className="text-xl font-bold text-[var(--color-text-primary)]">
                                {product.name}
                            </h3>

                            <p className="text-sm text-[var(--color-text-secondary)]">
                                SKU: {product.sku || '—'}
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

                    {/* Basic information */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Info
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Basic Information
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem label="Product Name" value={product.name} />
                            <DetailItem label="SKU" value={product.sku} />
                            <DetailItem label="Category" value={category} />
                            <DetailItem label="Brand" value={product.brand} />
                            <DetailItem label="Unit" value={product.unit} />
                            <DetailItem label="Barcode" value={product.barcode} />
                        </div>
                    </section>

                    {/* Description */}
                    <section className="space-y-3">
                        <h3 className="font-semibold text-[var(--color-text-primary)]">
                            Description
                        </h3>

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--color-text-secondary)]">
                                {product.description || 'No description available.'}
                            </p>
                        </div>
                    </section>

                    {/* Pricing */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <IndianRupee
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Pricing & Inventory Settings
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-[var(--color-border)] p-4">
                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Cost Price
                                </p>
                                <p className="mt-2 text-lg font-bold text-[var(--color-text-primary)]">
                                    {formatCurrency(product.costPrice)}
                                </p>
                            </div>

                            <div className="rounded-xl border border-[var(--color-border)] p-4">
                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Selling Price
                                </p>
                                <p className="mt-2 text-lg font-bold text-[var(--color-primary)]">
                                    {formatCurrency(product.sellingPrice)}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem
                                label="Reorder Level"
                                value={product.reorderLevel ?? 10}
                            />
                            <DetailItem
                                label="Unit of Measurement"
                                value={product.unit}
                            />
                        </div>
                    </section>

                    {/* Additional information */}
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
                                value={formatDate(product.createdAt)}
                            />
                            <DetailItem
                                label="Last Updated"
                                value={formatDate(product.updatedAt)}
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
                            onClick={() => onEdit?.(product)}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                        >
                            <Pencil size={17} />
                            Edit Product
                        </button>
                    )}
                </footer>
            </section>
        </div>
    )
}

export default ProductDetails

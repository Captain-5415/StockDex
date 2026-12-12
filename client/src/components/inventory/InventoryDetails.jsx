
import {
    X,
    Package,
    Tag,
    Barcode,
    Boxes,
    IndianRupee,
    CalendarClock,
    Pencil,
    RefreshCw,
} from 'lucide-react'

const formatCurrency = (value) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`

const formatDate = (date) => {
    if (!date) return '—'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return '—'

    return parsedDate.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
    })
}

function InventoryDetails({
    open,
    inventory,
    userRole = 'staff',
    onClose,
    onAdjust,
    onEditReorderLevel,
}) {
    if (!open || !inventory) return null

    const product = inventory.product || {}
    const quantity = Number(inventory.quantity ?? 0)
    const reorderLevel = Number(inventory.reorderLevel ?? product.reorderLevel ?? 10)

    const canManageInventory = ['admin', 'manager'].includes(userRole)

    const stockStatus = quantity === 0
        ? {
            label: 'Out of Stock',
            className: 'bg-red-500/10 text-red-600',
        }
        : quantity <= reorderLevel
            ? {
                label: 'Low Stock',
                className: 'bg-amber-500/10 text-amber-600',
            }
            : {
                label: 'In Stock',
                className: 'bg-green-500/10 text-green-600',
            }

    const detailRows = [
        {
            label: 'Category',
            value: product.category?.name || '—',
            icon: Tag,
        },
        {
            label: 'Brand',
            value: product.brand || '—',
            icon: Package,
        },
        {
            label: 'Barcode',
            value: product.barcode || '—',
            icon: Barcode,
        },
        {
            label: 'Unit',
            value: product.unit || 'piece',
            icon: Boxes,
        },
        {
            label: 'Cost Price',
            value: formatCurrency(product.costPrice),
            icon: IndianRupee,
        },
        {
            label: 'Selling Price',
            value: formatCurrency(product.sellingPrice),
            icon: IndianRupee,
        },
    ]

    return (
        <div className="fixed inset-0 z-[90]">
            <button
                type="button"
                aria-label="Close inventory details"
                onClick={onClose}
                className="absolute inset-0 bg-black/40"
            />

            <aside className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                            Inventory Overview
                        </p>

                        <h2 className="mt-1 text-xl font-bold text-[var(--color-text-primary)]">
                            Stock Details
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close details"
                        className="rounded-lg p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-hover)]"
                    >
                        <X size={21} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 space-y-6 overflow-y-auto p-6">

                    {/* Product */}
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--color-surface-secondary)]">
                            {product.imageUrl ? (
                                <img
                                    src={product.imageUrl}
                                    alt={product.name || 'Product'}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <Package
                                    size={27}
                                    className="text-[var(--color-text-muted)]"
                                />
                            )}
                        </div>

                        <div className="min-w-0">
                            <h3 className="truncate text-lg font-bold text-[var(--color-text-primary)]">
                                {product.name || 'Unknown Product'}
                            </h3>

                            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                                SKU: {product.sku || '—'}
                            </p>
                        </div>
                    </div>

                    {/* Stock quantity */}
                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Available Stock
                            </p>

                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stockStatus.className}`}>
                                {stockStatus.label}
                            </span>
                        </div>

                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-4xl font-bold text-[var(--color-text-primary)]">
                                {quantity}
                            </span>

                            <span className="text-sm text-[var(--color-text-muted)]">
                                {product.unit || 'pieces'}
                            </span>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                            <div>
                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Reorder Level
                                </p>

                                <p className="mt-1 font-semibold text-[var(--color-text-primary)]">
                                    {reorderLevel} {product.unit || 'pieces'}
                                </p>
                            </div>

                            {canManageInventory && (
                                <button
                                    type="button"
                                    onClick={() => onEditReorderLevel?.(inventory)}
                                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                                >
                                    <Pencil size={14} />
                                    Edit Level
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Product information */}
                    <section>
                        <h3 className="mb-4 font-semibold text-[var(--color-text-primary)]">
                            Product Information
                        </h3>

                        <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] px-4">
                            {detailRows.map((item) => {
                                const Icon = item.icon

                                return (
                                    <div
                                        key={item.label}
                                        className="flex items-center justify-between gap-4 py-4"
                                    >
                                        <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
                                            <Icon size={16} />
                                            {item.label}
                                        </div>

                                        <span className="break-all text-right text-sm font-medium text-[var(--color-text-primary)]">
                                            {item.value}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </section>

                    {/* Last update */}
                    <div className="rounded-xl border border-[var(--color-border)] p-4">
                        <div className="flex items-center gap-3">
                            <CalendarClock
                                size={19}
                                className="text-[var(--color-primary)]"
                            />

                            <div>
                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Last Stock Updated
                                </p>

                                <p className="mt-1 text-sm font-medium text-[var(--color-text-primary)]">
                                    {formatDate(inventory.lastStockUpdated)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="border-t border-[var(--color-border)] p-5">
                    <div className="flex flex-col-reverse gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                        >
                            Close
                        </button>

                        {canManageInventory && (
                            <button
                                type="button"
                                onClick={() => onAdjust?.(inventory)}
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                            >
                                <RefreshCw size={16} />
                                Adjust Stock
                            </button>
                        )}
                    </div>
                </div>
            </aside>
        </div>
    )
}

export default InventoryDetails

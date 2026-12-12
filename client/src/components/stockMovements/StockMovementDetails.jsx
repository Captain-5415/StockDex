
import {
    X,
    ArrowLeftRight,
    Package,
    User,
    CalendarDays,
    FileText,
    Info,
} from 'lucide-react'

const formatDate = (value) => {
    if (!value) return 'Not available'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return 'Not available'

    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

const formatMovementType = (value) => {
    const labels = {
        stock_in: 'Stock In',
        stock_out: 'Stock Out',
        adjustment: 'Stock Adjustment',
        return: 'Product Return',
        damaged: 'Damaged Stock',
    }

    return labels[value] || value || 'Unknown'
}

const DetailItem = ({ label, value }) => (
    <div className="space-y-1">
        <p className="text-xs font-medium text-[var(--color-text-muted)]">
            {label}
        </p>
        <p className="break-words text-sm font-medium text-[var(--color-text-primary)]">
            {value ?? '—'}
        </p>
    </div>
)

function StockMovementDetails({ open, movement, onClose }) {
    if (!open || !movement) return null

    const product =
        typeof movement.product === 'object'
            ? movement.product
            : null

    const performedBy =
        typeof movement.performedBy === 'object'
            ? movement.performedBy
            : null

    const movementType = movement.movementType

    const isIncrease = ['stock_in', 'return'].includes(movementType)
    const isDecrease = ['stock_out', 'damaged'].includes(movementType)

    const quantityLabel =
        movementType === 'adjustment'
            ? 'Adjustment Difference'
            : 'Movement Quantity'

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close movement details"
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="movement-details-title"
                className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
            >
                {/* Header */}
                <header className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <ArrowLeftRight size={22} />
                        </div>

                        <div>
                            <h2
                                id="movement-details-title"
                                className="text-lg font-semibold text-[var(--color-text-primary)]"
                            >
                                Stock Movement Details
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                Complete inventory movement information.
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

                    {/* Movement overview */}
                    <section className="space-y-4 rounded-xl border border-[var(--color-border)] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Movement Overview
                            </h3>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${isIncrease
                                        ? 'bg-green-500/10 text-green-600'
                                        : isDecrease
                                            ? 'bg-red-500/10 text-red-600'
                                            : 'bg-blue-500/10 text-blue-600'
                                    }`}
                            >
                                {formatMovementType(movementType)}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <DetailItem
                                label={quantityLabel}
                                value={movement.quantity ?? '—'}
                            />
                            <DetailItem
                                label="Reference Number"
                                value={movement.reference || '—'}
                            />
                        </div>
                    </section>

                    {/* Product information */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Package
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Product Information
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem
                                label="Product Name"
                                value={product?.name || 'Not available'}
                            />
                            <DetailItem
                                label="SKU"
                                value={product?.sku || 'Not available'}
                            />
                        </div>
                    </section>

                    {/* Inventory change */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Info
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Inventory Change
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem
                                label="Previous Quantity"
                                value={movement.previousQuantity}
                            />
                            <DetailItem
                                label="New Quantity"
                                value={movement.newQuantity}
                            />
                        </div>
                    </section>

                    {/* Reason */}
                    <section className="space-y-3">
                        <div className="flex items-center gap-2">
                            <FileText
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Reason
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--color-text-secondary)]">
                                {movement.reason || 'No reason provided.'}
                            </p>
                        </div>
                    </section>

                    {/* User information */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <User
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Performed By
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem
                                label="User Name"
                                value={performedBy?.name || 'Not available'}
                            />
                            <DetailItem
                                label="Email"
                                value={performedBy?.email || 'Not available'}
                            />
                        </div>
                    </section>

                    {/* Date */}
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

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <DetailItem
                                label="Movement Date"
                                value={formatDate(
                                    movement.movementDate || movement.createdAt
                                )}
                            />
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <footer className="flex justify-end border-t border-[var(--color-border)] px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                    >
                        Close
                    </button>
                </footer>
            </section>
        </div>
    )
}

export default StockMovementDetails

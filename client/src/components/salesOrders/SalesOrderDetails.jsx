
import {
    X,
    ShoppingCart,
    User,
    Package,
    CalendarDays,
    FileText,
    Phone,
    Mail,
    MapPin,
    CheckCircle2,
    XCircle,
    Clock,
    Truck,
} from 'lucide-react'

const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(value) || 0)

const formatDate = (value) => {
    if (!value) return '—'

    return new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

const statusStyles = {
    draft: 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]',
    confirmed: 'bg-blue-500/10 text-blue-600',
    partially_dispatched: 'bg-[var(--color-warning)]/10 text-[var(--color-warning)]',
    dispatched: 'bg-green-500/10 text-green-600',
    cancelled: 'bg-[var(--color-danger)]/10 text-[var(--color-danger)]',
}

const statusLabels = {
    draft: 'Draft',
    confirmed: 'Confirmed',
    partially_dispatched: 'Partially Dispatched',
    dispatched: 'Dispatched',
    cancelled: 'Cancelled',
}

function DetailRow({ label, value }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="text-sm text-[var(--color-text-secondary)]">{label}</span>
            <span className="text-sm font-medium text-[var(--color-text-primary)]">
                {value || '—'}
            </span>
        </div>
    )
}

function SalesOrderDetails({
    open,
    onClose,
    order,
    canManage = false,
    onConfirm,
    onCancel,
    updating = false,
}) {
    if (!open || !order) return null

    const items = order.items || []
    const status = order.status || 'draft'
    const canConfirm = canManage && status === 'draft'
    const canCancel =
        canManage &&
        ['draft', 'confirmed'].includes(status) &&
        !items.some((item) => Number(item.dispatchedQuantity) > 0)

    const handleConfirm = () => {
        if (onConfirm) onConfirm(order._id)
    }

    const handleCancel = () => {
        if (onCancel) onCancel(order._id)
    }

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close sales order details"
                className="absolute inset-0 bg-black/40"
                onClick={() => !updating && onClose()}
            />

            <div className="relative flex h-full w-full max-w-3xl flex-col bg-[var(--color-surface)] shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <ShoppingCart size={21} />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                                Sales Order Details
                            </h2>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                {order.salesOrderNumber || 'Sales Order'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={updating}
                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
                    {/* Status and dates */}
                    <section className="rounded-xl border border-[var(--color-border)] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
                                    Order Status
                                </p>
                                <span
                                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status] || statusStyles.draft}`}
                                >
                                    {statusLabels[status] || status}
                                </span>
                            </div>

                            <div className="text-right">
                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Order Date
                                </p>
                                <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                                    {formatDate(order.orderDate || order.createdAt)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2">
                            <div className="flex items-center gap-2">
                                <CalendarDays
                                    size={16}
                                    className="text-[var(--color-text-muted)]"
                                />
                                <div>
                                    <p className="text-xs text-[var(--color-text-muted)]">
                                        Expected Delivery
                                    </p>
                                    <p className="text-sm font-medium text-[var(--color-text-primary)]">
                                        {formatDate(order.expectedDeliveryDate)}
                                    </p>
                                </div>
                            </div>

                            {order.dispatchedAt && (
                                <div className="flex items-center gap-2">
                                    <Truck
                                        size={16}
                                        className="text-[var(--color-text-muted)]"
                                    />
                                    <div>
                                        <p className="text-xs text-[var(--color-text-muted)]">
                                            Dispatched On
                                        </p>
                                        <p className="text-sm font-medium text-[var(--color-text-primary)]">
                                            {formatDate(order.dispatchedAt)}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Customer */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <User size={18} className="text-[var(--color-primary)]" />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Customer Information
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <h4 className="font-semibold text-[var(--color-text-primary)]">
                                {order.customerName}
                            </h4>

                            <div className="mt-3 space-y-2">
                                {order.customerPhone && (
                                    <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                                        <Phone size={15} />
                                        {order.customerPhone}
                                    </div>
                                )}

                                {order.customerEmail && (
                                    <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                                        <Mail size={15} />
                                        {order.customerEmail}
                                    </div>
                                )}

                                {order.customerAddress && (
                                    <div className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                                        <MapPin size={15} className="mt-0.5 shrink-0" />
                                        <span>{order.customerAddress}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Products */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <Package size={18} className="text-[var(--color-primary)]" />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Ordered Products
                            </h3>
                            <span className="rounded-full bg-[var(--color-surface-secondary)] px-2 py-0.5 text-xs text-[var(--color-text-secondary)]">
                                {items.length} {items.length === 1 ? 'Item' : 'Items'}
                            </span>
                        </div>

                        <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[650px] text-left">
                                    <thead className="bg-[var(--color-surface-secondary)]">
                                        <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                                            <th className="px-4 py-3">Product</th>
                                            <th className="px-4 py-3 text-right">Price</th>
                                            <th className="px-4 py-3 text-right">Quantity</th>
                                            <th className="px-4 py-3 text-right">Discount</th>
                                            <th className="px-4 py-3 text-right">Tax</th>
                                            <th className="px-4 py-3 text-right">Total</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[var(--color-border)]">
                                        {items.map((item, index) => {
                                            const product = item.product || {}
                                            const productName =
                                                typeof product === 'string'
                                                    ? 'Product'
                                                    : product.name || 'Product'
                                            const unitPrice = Number(item.unitPrice) || 0
                                            const quantity = Number(item.quantity) || 0
                                            const discount = Number(item.discount) || 0
                                            const taxRate = Number(item.taxRate) || 0
                                            const itemSubtotal = unitPrice * quantity
                                            const taxable = Math.max(0, itemSubtotal - discount)
                                            const calculatedTax = taxable * taxRate / 100
                                            const total =
                                                item.totalPrice !== undefined
                                                    ? Number(item.totalPrice)
                                                    : taxable + calculatedTax

                                            return (
                                                <tr key={item._id || index}>
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm font-medium text-[var(--color-text-primary)]">
                                                            {productName}
                                                        </p>
                                                        {product.sku && (
                                                            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                                                                SKU: {product.sku}
                                                            </p>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-sm text-[var(--color-text-secondary)]">
                                                        {formatCurrency(unitPrice)}
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-sm text-[var(--color-text-primary)]">
                                                        {quantity} {product.unit || ''}
                                                        {item.dispatchedQuantity > 0 && (
                                                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                                Dispatched: {item.dispatchedQuantity}
                                                            </p>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-sm text-[var(--color-text-secondary)]">
                                                        {formatCurrency(discount)}
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-sm text-[var(--color-text-secondary)]">
                                                        {taxRate}%
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-sm font-semibold text-[var(--color-text-primary)]">
                                                        {formatCurrency(total)}
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {items.length === 0 && (
                                <p className="p-6 text-center text-sm text-[var(--color-text-secondary)]">
                                    No products found in this order.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Financial summary */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <ShoppingCart size={18} className="text-[var(--color-primary)]" />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Payment Summary
                            </h3>
                        </div>

                        <div className="space-y-2 rounded-xl border border-[var(--color-border)] p-4">
                            <DetailRow
                                label="Subtotal"
                                value={formatCurrency(order.subtotal)}
                            />
                            <DetailRow
                                label="Discount"
                                value={`- ${formatCurrency(order.discountAmount)}`}
                            />
                            <DetailRow
                                label="Tax"
                                value={formatCurrency(order.taxAmount)}
                            />
                            <div className="border-t border-[var(--color-border)] pt-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-[var(--color-text-primary)]">
                                        Grand Total
                                    </span>
                                    <span className="text-xl font-bold text-[var(--color-primary)]">
                                        {formatCurrency(order.grandTotal)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Notes and creator */}
                    {(order.notes || order.createdBy) && (
                        <section className="space-y-3">
                            {order.notes && (
                                <div>
                                    <div className="mb-2 flex items-center gap-2">
                                        <FileText
                                            size={17}
                                            className="text-[var(--color-primary)]"
                                        />
                                        <h3 className="font-semibold text-[var(--color-text-primary)]">
                                            Order Notes
                                        </h3>
                                    </div>
                                    <p className="rounded-xl border border-[var(--color-border)] p-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                        {order.notes}
                                    </p>
                                </div>
                            )}

                            {order.createdBy && (
                                <div className="text-xs text-[var(--color-text-muted)]">
                                    Created by:{' '}
                                    {typeof order.createdBy === 'string'
                                        ? order.createdBy
                                        : order.createdBy.name || order.createdBy.email || '—'}
                                </div>
                            )}
                        </section>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={updating}
                        className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        Close
                    </button>

                    {canManage && (
                        <div className="flex flex-col gap-2 sm:flex-row">
                            {canCancel && (
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={updating}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-danger)]/40 px-4 py-2.5 text-sm font-semibold text-[var(--color-danger)] transition hover:bg-[var(--color-danger)]/5 disabled:opacity-50"
                                >
                                    <XCircle size={16} />
                                    Cancel Order
                                </button>
                            )}

                            {canConfirm && (
                                <button
                                    type="button"
                                    onClick={handleConfirm}
                                    disabled={updating}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
                                >
                                    <CheckCircle2 size={16} />
                                    Confirm Order
                                </button>
                            )}
                        </div>
                    )}

                    {updating && (
                        <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                            <Clock size={15} className="animate-pulse" />
                            Updating order...
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default SalesOrderDetails

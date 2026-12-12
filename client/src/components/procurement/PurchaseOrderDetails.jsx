
import {
    X,
    ShoppingCart,
    Building2,
    Package,
    CalendarDays,
    FileText,
    Truck,
    IndianRupee,
} from 'lucide-react'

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

const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(value) || 0)

const formatQuantity = (value) =>
    new Intl.NumberFormat('en-IN', {
        maximumFractionDigits: 3,
    }).format(Number(value) || 0)

const statusStyles = {
    draft: 'bg-gray-500/10 text-gray-500',
    ordered: 'bg-blue-500/10 text-blue-500',
    partially_received: 'bg-amber-500/10 text-amber-600',
    received: 'bg-green-500/10 text-green-600',
    cancelled: 'bg-red-500/10 text-red-500',
}

const statusLabels = {
    draft: 'Draft',
    ordered: 'Ordered',
    partially_received: 'Partially Received',
    received: 'Received',
    cancelled: 'Cancelled',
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

const SectionTitle = ({ icon: Icon, children }) => (
    <div className="flex items-center gap-2">
        <Icon size={18} className="text-[var(--color-primary)]" />
        <h3 className="font-semibold text-[var(--color-text-primary)]">
            {children}
        </h3>
    </div>
)

function PurchaseOrderDetails({ open, purchaseOrder, onClose }) {
    if (!open || !purchaseOrder) return null

    const order = purchaseOrder
    const vendor = order.vendor || {}
    const items = order.items || []
    const status = order.status || 'draft'

    const totalOrdered = items.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    )

    const totalReceived = items.reduce(
        (total, item) => total + Number(item.receivedQuantity || 0),
        0
    )

    const progress = totalOrdered > 0
        ? Math.min((totalReceived / totalOrdered) * 100, 100)
        : 0

    const createdBy = order.createdBy?.name || 'Not available'

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close purchase order details"
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="purchase-order-details-title"
                className="relative z-10 flex h-full w-full max-w-3xl flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
            >
                {/* Header */}
                <header className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <ShoppingCart size={22} />
                        </div>

                        <div>
                            <h2
                                id="purchase-order-details-title"
                                className="text-lg font-semibold text-[var(--color-text-primary)]"
                            >
                                Purchase Order Details
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                Complete purchase order information.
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

                    {/* Order Overview */}
                    <section className="rounded-xl border border-[var(--color-border)] p-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                                    <ShoppingCart size={27} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-[var(--color-text-muted)]">
                                        Purchase Order Number
                                    </p>
                                    <h3 className="break-all text-lg font-bold text-[var(--color-text-primary)]">
                                        {order.purchaseOrderNumber || '—'}
                                    </h3>
                                </div>
                            </div>

                            <span
                                className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status] || statusStyles.draft
                                    }`}
                            >
                                {statusLabels[status] || status}
                            </span>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--color-border)] pt-4 sm:grid-cols-3">
                            <DetailItem
                                label="Order Date"
                                value={formatDate(order.orderDate)}
                            />
                            <DetailItem
                                label="Expected Delivery"
                                value={formatDate(order.expectedDeliveryDate)}
                            />
                            <DetailItem
                                label="Received Date"
                                value={formatDate(order.receivedAt)}
                            />
                        </div>
                    </section>

                    {/* Receiving Progress */}
                    <section className="space-y-3 rounded-xl border border-[var(--color-border)] p-4">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <Truck
                                    size={18}
                                    className="text-[var(--color-primary)]"
                                />
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Receiving Progress
                                </h3>
                            </div>

                            <span className="text-sm font-semibold text-[var(--color-primary)]">
                                {progress.toFixed(1)}%
                            </span>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-[var(--color-surface-hover)]">
                            <div
                                className="h-full rounded-full bg-[var(--color-primary)] transition-all"
                                style={{ width: `${progress}%` }}
                            />
                        </div>

                        <div className="flex flex-wrap justify-between gap-2 text-xs text-[var(--color-text-muted)]">
                            <span>
                                Received: {formatQuantity(totalReceived)}
                            </span>
                            <span>
                                Ordered: {formatQuantity(totalOrdered)}
                            </span>
                        </div>
                    </section>

                    {/* Vendor Information */}
                    <section className="space-y-4">
                        <SectionTitle icon={Building2}>
                            Vendor Information
                        </SectionTitle>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem
                                label="Vendor Name"
                                value={vendor.vendorName}
                            />
                            <DetailItem
                                label="Email Address"
                                value={vendor.email}
                            />
                            <DetailItem
                                label="Phone Number"
                                value={vendor.phone}
                            />
                            <DetailItem
                                label="Address"
                                value={vendor.address}
                            />
                        </div>
                    </section>

                    {/* Ordered Products */}
                    <section className="space-y-4">
                        <SectionTitle icon={Package}>
                            Ordered Products ({items.length})
                        </SectionTitle>

                        <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[760px] text-left text-sm">
                                    <thead className="bg-[var(--color-surface-hover)] text-xs text-[var(--color-text-muted)]">
                                        <tr>
                                            <th className="px-4 py-3 font-semibold">
                                                Product
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Ordered
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Received
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Unit Price
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Tax
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Discount
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Total
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[var(--color-border)]">
                                        {items.map((item, index) => (
                                            <tr
                                                key={item._id || item.product?._id || index}
                                                className="text-[var(--color-text-secondary)]"
                                            >
                                                <td className="px-4 py-3">
                                                    <p className="font-medium text-[var(--color-text-primary)]">
                                                        {item.product?.name || 'Unknown Product'}
                                                    </p>
                                                    <p className="text-xs text-[var(--color-text-muted)]">
                                                        SKU: {item.product?.sku || '—'}
                                                    </p>
                                                </td>

                                                <td className="px-4 py-3">
                                                    {formatQuantity(item.quantity)}{' '}
                                                    {item.product?.unit || ''}
                                                </td>

                                                <td className="px-4 py-3">
                                                    <span className="font-medium text-[var(--color-text-primary)]">
                                                        {formatQuantity(item.receivedQuantity)}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3">
                                                    {formatCurrency(item.unitPrice)}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {Number(item.taxRate || 0)}%
                                                </td>

                                                <td className="px-4 py-3">
                                                    {formatCurrency(item.discount)}
                                                </td>

                                                <td className="px-4 py-3 font-semibold text-[var(--color-text-primary)]">
                                                    {formatCurrency(item.totalPrice)}
                                                </td>
                                            </tr>
                                        ))}

                                        {items.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    className="px-4 py-8 text-center text-sm text-[var(--color-text-muted)]"
                                                >
                                                    No products found in this order.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                    {/* Order Summary */}
                    <section className="space-y-4">
                        <SectionTitle icon={IndianRupee}>
                            Order Summary
                        </SectionTitle>

                        <div className="space-y-3 rounded-xl border border-[var(--color-border)] p-4">
                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-[var(--color-text-secondary)]">
                                    Subtotal
                                </span>
                                <span className="font-medium text-[var(--color-text-primary)]">
                                    {formatCurrency(order.subtotal)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-[var(--color-text-secondary)]">
                                    Tax Amount
                                </span>
                                <span className="font-medium text-[var(--color-text-primary)]">
                                    {formatCurrency(order.taxAmount)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-3 text-sm">
                                <span className="text-[var(--color-text-secondary)]">
                                    Discount
                                </span>
                                <span className="font-medium text-green-600">
                                    - {formatCurrency(order.discountAmount)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-3 border-t border-[var(--color-border)] pt-3">
                                <span className="font-semibold text-[var(--color-text-primary)]">
                                    Grand Total
                                </span>
                                <span className="text-lg font-bold text-[var(--color-primary)]">
                                    {formatCurrency(order.grandTotal)}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Additional Notes */}
                    <section className="space-y-4">
                        <SectionTitle icon={FileText}>
                            Additional Notes
                        </SectionTitle>

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--color-text-secondary)]">
                                {order.notes || 'No additional notes available.'}
                            </p>
                        </div>
                    </section>

                    {/* Record Information */}
                    <section className="space-y-4">
                        <SectionTitle icon={CalendarDays}>
                            Record Information
                        </SectionTitle>

                        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-2">
                            <DetailItem
                                label="Created By"
                                value={createdBy}
                            />
                            <DetailItem
                                label="Created On"
                                value={formatDate(order.createdAt)}
                            />
                            <DetailItem
                                label="Last Updated"
                                value={formatDate(order.updatedAt)}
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

export default PurchaseOrderDetails

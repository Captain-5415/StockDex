
import {
    X,
    Truck,
    User,
    Package,
    CalendarDays,
    FileText,
    Phone,
    MapPin,
    CheckCircle2,
    AlertCircle,
    Clock,
    RotateCcw,
    Navigation,
    Hash,
} from 'lucide-react'

const formatDate = (value) => {
    if (!value) return '—'

    return new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

const statusStyles = {
    dispatched: 'bg-blue-500/10 text-blue-600',
    in_transit: 'bg-[var(--color-warning)]/10 text-[var(--color-warning)]',
    delivered: 'bg-green-500/10 text-green-600',
    failed: 'bg-[var(--color-danger)]/10 text-[var(--color-danger)]',
    returned: 'bg-purple-500/10 text-purple-600',
}

const statusLabels = {
    dispatched: 'Dispatched',
    in_transit: 'In Transit',
    delivered: 'Delivered',
    failed: 'Failed',
    returned: 'Returned',
}

const statusTransitions = {
    dispatched: ['in_transit', 'delivered', 'failed'],
    in_transit: ['delivered', 'failed', 'returned'],
    failed: ['in_transit', 'returned'],
    delivered: [],
    returned: [],
}

const transitionLabels = {
    in_transit: 'Mark In Transit',
    delivered: 'Mark Delivered',
    failed: 'Mark Failed',
    returned: 'Mark Returned',
}

function DetailRow({ label, value }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="text-sm text-[var(--color-text-secondary)]">
                {label}
            </span>
            <span className="text-right text-sm font-medium text-[var(--color-text-primary)]">
                {value || '—'}
            </span>
        </div>
    )
}

function DispatchDetails({
    open,
    onClose,
    dispatch,
    canManage = false,
    onUpdateStatus,
    updating = false,
}) {
    if (!open || !dispatch) return null

    const status = dispatch.status || 'dispatched'
    const availableTransitions = statusTransitions[status] || []
    const items = dispatch.items || []

    const handleStatusUpdate = (nextStatus) => {
        if (onUpdateStatus) {
            onUpdateStatus(nextStatus)
        }
    }

    const totalQuantity = items.reduce(
        (total, item) => total + (Number(item.quantity) || 0),
        0,
    )

    const salesOrder = dispatch.salesOrder
    const salesOrderNumber =
        typeof salesOrder === 'object'
            ? salesOrder?.salesOrderNumber
            : salesOrder

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close dispatch details"
                className="absolute inset-0 bg-black/40"
                onClick={() => !updating && onClose()}
            />

            <div className="relative flex h-full w-full max-w-3xl flex-col bg-[var(--color-surface)] shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <Truck size={21} />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                                Dispatch Details
                            </h2>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                {dispatch.dispatchNumber || 'Dispatch'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={updating}
                        aria-label="Close"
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
                                    Dispatch Status
                                </p>

                                <span
                                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status] || statusStyles.dispatched}`}
                                >
                                    {statusLabels[status] || status}
                                </span>
                            </div>

                            <div className="text-right">
                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Dispatch Date
                                </p>
                                <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                                    {formatDate(dispatch.dispatchDate || dispatch.createdAt)}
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
                                        {formatDate(dispatch.expectedDeliveryDate)}
                                    </p>
                                </div>
                            </div>

                            {dispatch.deliveredAt && (
                                <div className="flex items-center gap-2">
                                    <CheckCircle2
                                        size={16}
                                        className="text-green-600"
                                    />
                                    <div>
                                        <p className="text-xs text-[var(--color-text-muted)]">
                                            Delivered On
                                        </p>
                                        <p className="text-sm font-medium text-[var(--color-text-primary)]">
                                            {formatDate(dispatch.deliveredAt)}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Customer */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <User
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Customer Information
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <h4 className="font-semibold text-[var(--color-text-primary)]">
                                {dispatch.customerName}
                            </h4>

                            <div className="mt-3 space-y-2">
                                {dispatch.customerPhone && (
                                    <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                                        <Phone size={15} />
                                        {dispatch.customerPhone}
                                    </div>
                                )}

                                {dispatch.customerAddress && (
                                    <div className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]">
                                        <MapPin size={15} className="mt-0.5 shrink-0" />
                                        <span>{dispatch.customerAddress}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Sales Order */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <Hash
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Related Sales Order
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <DetailRow
                                label="Sales Order Number"
                                value={salesOrderNumber}
                            />

                            {typeof salesOrder === 'object' && salesOrder?.status && (
                                <DetailRow
                                    label="Sales Order Status"
                                    value={salesOrder.status.replaceAll('_', ' ')}
                                />
                            )}
                        </div>
                    </section>

                    {/* Products */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <Package
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Dispatched Products
                            </h3>

                            <span className="rounded-full bg-[var(--color-surface-secondary)] px-2 py-0.5 text-xs text-[var(--color-text-secondary)]">
                                {items.length} {items.length === 1 ? 'Item' : 'Items'}
                            </span>
                        </div>

                        <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[450px] text-left">
                                    <thead className="bg-[var(--color-surface-secondary)]">
                                        <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                                            <th className="px-4 py-3">Product</th>
                                            <th className="px-4 py-3 text-right">SKU</th>
                                            <th className="px-4 py-3 text-right">Quantity</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[var(--color-border)]">
                                        {items.map((item, index) => {
                                            const product =
                                                typeof item.product === 'object'
                                                    ? item.product
                                                    : {}

                                            return (
                                                <tr key={item._id || index}>
                                                    <td className="px-4 py-3">
                                                        <p className="text-sm font-medium text-[var(--color-text-primary)]">
                                                            {product.name || 'Product'}
                                                        </p>
                                                        {product.brand && (
                                                            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                                                                {product.brand}
                                                            </p>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-sm text-[var(--color-text-secondary)]">
                                                        {product.sku || '—'}
                                                    </td>

                                                    <td className="px-4 py-3 text-right text-sm font-semibold text-[var(--color-text-primary)]">
                                                        {item.quantity} {product.unit || ''}
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {items.length === 0 && (
                                <p className="p-6 text-center text-sm text-[var(--color-text-secondary)]">
                                    No products found in this dispatch.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Dispatch Summary */}
                    <section>
                        <div className="mb-3 flex items-center gap-2">
                            <Truck
                                size={18}
                                className="text-[var(--color-primary)]"
                            />
                            <h3 className="font-semibold text-[var(--color-text-primary)]">
                                Dispatch Summary
                            </h3>
                        </div>

                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <DetailRow
                                label="Total Product Types"
                                value={items.length}
                            />
                            <DetailRow
                                label="Total Dispatched Quantity"
                                value={totalQuantity}
                            />
                            <DetailRow
                                label="Courier Company"
                                value={dispatch.courierCompany}
                            />
                            <DetailRow
                                label="Tracking Number"
                                value={dispatch.trackingNumber}
                            />
                            <DetailRow
                                label="Vehicle Number"
                                value={dispatch.vehicleNumber}
                            />
                        </div>
                    </section>

                    {/* Delivery Details */}
                    {(dispatch.deliveryAddress || dispatch.deliveryNotes) && (
                        <section>
                            <div className="mb-3 flex items-center gap-2">
                                <MapPin
                                    size={18}
                                    className="text-[var(--color-primary)]"
                                />
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Delivery Information
                                </h3>
                            </div>

                            <div className="space-y-4 rounded-xl border border-[var(--color-border)] p-4">
                                {dispatch.deliveryAddress && (
                                    <div>
                                        <p className="mb-1 text-xs font-medium text-[var(--color-text-muted)]">
                                            Delivery Address
                                        </p>
                                        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                            {dispatch.deliveryAddress}
                                        </p>
                                    </div>
                                )}

                                {dispatch.deliveryNotes && (
                                    <div>
                                        <div className="mb-2 flex items-center gap-2">
                                            <FileText
                                                size={16}
                                                className="text-[var(--color-primary)]"
                                            />
                                            <p className="text-xs font-medium text-[var(--color-text-muted)]">
                                                Delivery Notes
                                            </p>
                                        </div>
                                        <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                            {dispatch.deliveryNotes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Creator */}
                    {dispatch.createdBy && (
                        <div className="text-xs text-[var(--color-text-muted)]">
                            Created by:{' '}
                            {typeof dispatch.createdBy === 'string'
                                ? dispatch.createdBy
                                : dispatch.createdBy.name ||
                                dispatch.createdBy.email ||
                                '—'}
                        </div>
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

                    {canManage && availableTransitions.length > 0 && (
                        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                            {availableTransitions.map((nextStatus) => (
                                <button
                                    key={nextStatus}
                                    type="button"
                                    onClick={() => handleStatusUpdate(nextStatus)}
                                    disabled={updating}
                                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${nextStatus === 'failed' || nextStatus === 'returned'
                                        ? 'border border-[var(--color-danger)]/40 text-[var(--color-danger)] hover:bg-[var(--color-danger)]/5'
                                        : 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]'
                                        }`}
                                >
                                    {nextStatus === 'delivered' ? (
                                        <CheckCircle2 size={16} />
                                    ) : nextStatus === 'failed' ? (
                                        <AlertCircle size={16} />
                                    ) : nextStatus === 'returned' ? (
                                        <RotateCcw size={16} />
                                    ) : (
                                        <Navigation size={16} />
                                    )}
                                    {transitionLabels[nextStatus]}
                                </button>
                            ))}
                        </div>
                    )}

                    {updating && (
                        <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                            <Clock size={15} className="animate-pulse" />
                            Updating dispatch...
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default DispatchDetails

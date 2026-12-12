
import { useState } from 'react'
import {
    X,
    Truck,
    Package,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react'

const wholeNumberUnits = ['piece', 'box', 'pack']

const formatQuantity = (value) =>
    new Intl.NumberFormat('en-IN', {
        maximumFractionDigits: 3,
    }).format(Number(value) || 0)

function ReceiveStockModal({
    open,
    purchaseOrder,
    onClose,
    onSubmit,
    saving = false,
}) {
    const [quantityState, setQuantityState] = useState({
        orderId: null,
        quantities: {},
    })
    const [error, setError] = useState('')

    if (!open || !purchaseOrder) return null

    const order = purchaseOrder
    const items = order.items || []
    const orderId = order._id

    const isReceivable = ['ordered', 'partially_received'].includes(
        order.status
    )

    const getProductId = (item) =>
        item.product?._id || item.product

    const getRemainingQuantity = (item) =>
        Math.max(
            0,
            Number(item.quantity || 0) -
            Number(item.receivedQuantity || 0)
        )

    const quantities =
        quantityState.orderId === orderId
            ? quantityState.quantities
            : {}

    const getEnteredQuantity = (item) =>
        quantities[getProductId(item)] ?? ''

    const updateQuantity = (productId, value) => {
        setQuantityState((previous) => ({
            orderId,
            quantities: {
                ...(previous.orderId === orderId
                    ? previous.quantities
                    : {}),
                [productId]: value,
            },
        }))
        setError('')
    }

    const receivableItems = items.filter(
        (item) => getRemainingQuantity(item) > 0
    )

    const totalRemaining = receivableItems.reduce(
        (total, item) => total + getRemainingQuantity(item),
        0
    )

    const totalReceiving = receivableItems.reduce(
        (total, item) =>
            total + (Number(getEnteredQuantity(item)) || 0),
        0
    )

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')

        if (saving) return

        if (!isReceivable) {
            setError('This purchase order is not available for receiving.')
            return
        }

        const receivedItems = []
        const validationErrors = []

        receivableItems.forEach((item, index) => {
            const productId = getProductId(item)
            const enteredValue = getEnteredQuantity(item)

            if (enteredValue === '') return

            const quantity = Number(enteredValue)
            const remaining = getRemainingQuantity(item)
            const productName = item.product?.name || `Product ${index + 1}`
            const unit = item.product?.unit || ''

            if (!Number.isFinite(quantity) || quantity <= 0) {
                validationErrors.push(
                    `${productName}: Enter a valid quantity greater than zero.`
                )
                return
            }

            if (quantity > remaining) {
                validationErrors.push(
                    `${productName}: Maximum remaining quantity is ${formatQuantity(remaining)}.`
                )
                return
            }

            if (
                wholeNumberUnits.includes(unit) &&
                !Number.isInteger(quantity)
            ) {
                validationErrors.push(
                    `${productName}: ${unit} requires a whole number.`
                )
                return
            }

            receivedItems.push({
                product: productId,
                quantity,
            })
        })

        if (validationErrors.length > 0) {
            setError(validationErrors[0])
            return
        }

        if (receivedItems.length === 0) {
            setError('Enter a received quantity for at least one product.')
            return
        }

        const result = await onSubmit(receivedItems)

        if (result !== false) {
            setQuantityState({
                orderId: null,
                quantities: {},
            })
            setError('')
        }
    }

    return (
        <div
            className="fixed inset-0 z-[100] flex justify-end bg-black/50"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !saving
                ) {
                    onClose()
                }
            }}
        >
            <div className="flex h-full w-full max-w-3xl flex-col bg-[var(--color-surface)] shadow-2xl">

                {/* Header */}
                <header className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5">
                            <Truck
                                size={21}
                                className="text-[var(--color-primary)]"
                            />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                                Receive Stock
                            </h2>

                            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                                Record products received against this purchase order.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close receiving modal"
                        className="rounded-lg p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </header>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">

                        {/* Order Information */}
                        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]">
                                    <Package size={20} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-[var(--color-text-muted)]">
                                        Purchase Order
                                    </p>

                                    <h3 className="break-all text-base font-bold text-[var(--color-text-primary)]">
                                        {order.purchaseOrderNumber}
                                    </h3>

                                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                        Vendor: {order.vendor?.vendorName || 'Not available'}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Receiving Summary */}
                        <section className="grid grid-cols-2 gap-3">
                            <div className="rounded-xl border border-[var(--color-border)] p-4">
                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Remaining Quantity
                                </p>

                                <p className="mt-2 text-xl font-bold text-[var(--color-text-primary)]">
                                    {formatQuantity(totalRemaining)}
                                </p>
                            </div>

                            <div className="rounded-xl border border-[var(--color-border)] p-4">
                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Entering Now
                                </p>

                                <p className="mt-2 text-xl font-bold text-[var(--color-primary)]">
                                    {formatQuantity(totalReceiving)}
                                </p>
                            </div>
                        </section>

                        {/* Product Quantities */}
                        <section className="space-y-4">
                            <div className="border-b border-[var(--color-border)] pb-3">
                                <div className="flex items-center gap-2">
                                    <Package
                                        size={18}
                                        className="text-[var(--color-primary)]"
                                    />

                                    <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                                        Products to Receive
                                    </h3>
                                </div>

                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                    Enter the quantity physically received for each product.
                                </p>
                            </div>

                            {receivableItems.length > 0 ? (
                                <div className="space-y-4">
                                    {receivableItems.map((item, index) => {
                                        const product = item.product || {}
                                        const productId = getProductId(item)
                                        const remaining = getRemainingQuantity(item)
                                        const entered = getEnteredQuantity(item)
                                        const isWholeNumber =
                                            wholeNumberUnits.includes(product.unit)

                                        return (
                                            <div
                                                key={productId || index}
                                                className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                                                        <Package size={20} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <h4 className="break-words text-sm font-semibold text-[var(--color-text-primary)]">
                                                            {product.name || 'Unknown Product'}
                                                        </h4>

                                                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                            SKU: {product.sku || '—'}
                                                        </p>
                                                    </div>

                                                    <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600">
                                                        Pending
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-3 gap-3">
                                                    <div>
                                                        <p className="text-xs text-[var(--color-text-muted)]">
                                                            Ordered
                                                        </p>

                                                        <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                                                            {formatQuantity(item.quantity)}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-[var(--color-text-muted)]">
                                                            Received
                                                        </p>

                                                        <p className="mt-1 text-sm font-semibold text-green-600">
                                                            {formatQuantity(item.receivedQuantity)}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <p className="text-xs text-[var(--color-text-muted)]">
                                                            Remaining
                                                        </p>

                                                        <p className="mt-1 text-sm font-semibold text-amber-600">
                                                            {formatQuantity(remaining)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label
                                                        htmlFor={`receive-quantity-${productId}`}
                                                        className="mb-2 block text-sm font-medium text-[var(--color-text-secondary)]"
                                                    >
                                                        Quantity Received Now
                                                        <span className="ml-1 text-red-500">*</span>
                                                    </label>

                                                    <input
                                                        id={`receive-quantity-${productId}`}
                                                        type="number"
                                                        min="0"
                                                        max={remaining}
                                                        step={isWholeNumber ? '1' : '0.000001'}
                                                        value={entered}
                                                        onChange={(event) =>
                                                            updateQuantity(
                                                                productId,
                                                                event.target.value
                                                            )
                                                        }
                                                        disabled={saving || !isReceivable}
                                                        placeholder={`Maximum ${formatQuantity(remaining)}`}
                                                        className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)] disabled:opacity-60"
                                                    />

                                                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                        {product.unit || 'Units'} · Maximum receivable: {formatQuantity(remaining)}
                                                    </p>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-5 text-center">
                                    <CheckCircle2
                                        size={30}
                                        className="mx-auto text-green-600"
                                    />

                                    <p className="mt-2 text-sm font-semibold text-green-600">
                                        All products have been received.
                                    </p>
                                </div>
                            )}
                        </section>

                        {/* Information */}
                        <div className="flex items-start gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 p-3 text-xs leading-5 text-blue-600">
                            <AlertCircle size={17} className="mt-0.5 shrink-0" />

                            <p>
                                Only enter the quantities physically received.
                                You can receive the remaining products later.
                                Successful receiving automatically updates inventory
                                and stock movement records.
                            </p>
                        </div>

                        {/* Error */}
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}

                    </div>

                    {/* Footer */}
                    <footer className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                saving ||
                                !isReceivable ||
                                receivableItems.length === 0
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <>
                                    <RefreshCw size={16} className="animate-spin" />
                                    Receiving...
                                </>
                            ) : (
                                <>
                                    <Truck size={17} />
                                    Confirm Received Stock
                                </>
                            )}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    )
}

export default ReceiveStockModal

import { useCallback, useEffect, useState } from 'react'
import {
    AlertCircle,
    CalendarDays,
    CarFront,
    FileText,
    LoaderCircle,
    MapPin,
    Package,
    ShoppingCart,
    Truck,
    X,
} from 'lucide-react'
import salesOrderService from '../../services/salesOrderService'

const initialForm = {
    courierCompany: '',
    trackingNumber: '',
    vehicleNumber: '',
    expectedDeliveryDate: '',
    deliveryAddress: '',
    deliveryNotes: '',
}

const inputClass =
    'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-soft)]'

function DispatchForm({ open, onClose, onSubmit, saving }) {
    const [salesOrders, setSalesOrders] = useState([])
    const [loadingOrders, setLoadingOrders] = useState(true)
    const [loadingError, setLoadingError] = useState('')
    const [selectedOrderId, setSelectedOrderId] = useState('')
    const [quantities, setQuantities] = useState({})
    const [form, setForm] = useState(initialForm)
    const [formError, setFormError] = useState('')

    const selectedOrder = salesOrders.find(
        (order) => order._id === selectedOrderId,
    )

    useEffect(() => {
        if (!open) return undefined

        let cancelled = false

        const loadSalesOrders = async () => {
            setLoadingOrders(true)
            setLoadingError('')

            try {
                const [confirmedResponse, partialResponse] = await Promise.all([
                    salesOrderService.getSalesOrders({
                        status: 'confirmed',
                        limit: 100,
                    }),
                    salesOrderService.getSalesOrders({
                        status: 'partially_dispatched',
                        limit: 100,
                    }),
                ])

                if (!cancelled) {
                    const confirmedOrders = confirmedResponse.data || []
                    const partialOrders = partialResponse.data || []

                    setSalesOrders([...confirmedOrders, ...partialOrders])
                }
            } catch (error) {
                if (!cancelled) {
                    setLoadingError(
                        error.response?.data?.message ||
                        'Unable to load eligible sales orders. Please try again.',
                    )
                }
            } finally {
                if (!cancelled) {
                    setLoadingOrders(false)
                }
            }
        }

        loadSalesOrders()

        return () => {
            cancelled = true
        }
    }, [open])

    const handleClose = useCallback(() => {
        if (saving) return

        setSelectedOrderId('')
        setQuantities({})
        setForm(initialForm)
        setFormError('')
        setLoadingError('')
        onClose()
    }, [saving, onClose])

    useEffect(() => {
        if (!open) return undefined

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !saving) {
                handleClose()
            }
        }

        window.addEventListener('keydown', handleEscape)

        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', handleEscape)
        }
    }, [open, saving, handleClose])

    if (!open) return null

    const updateForm = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }))
    }

    const handleOrderChange = (event) => {
        const orderId = event.target.value
        const order = salesOrders.find((item) => item._id === orderId)

        setSelectedOrderId(orderId)
        setQuantities({})
        setFormError('')

        setForm((previous) => ({
            ...previous,
            deliveryAddress: order?.customerAddress || '',
        }))
    }

    const handleQuantityChange = (productId, value) => {
        setQuantities((previous) => ({
            ...previous,
            [productId]: value,
        }))
        setFormError('')
    }

    const getRemainingQuantity = (item) =>
        Math.max(
            0,
            Number(item.quantity || 0) -
            Number(item.dispatchedQuantity || 0),
        )

    const getSelectedItems = () => {
        if (!selectedOrder) return []

        return selectedOrder.items
            .filter((item) => Number(quantities[item.product?._id]) > 0)
            .map((item) => ({
                product: item.product,
                quantity: Number(quantities[item.product._id]),
                remaining: getRemainingQuantity(item),
            }))
    }


    const handleSubmit = async (event) => {
        event.preventDefault()
        setFormError('')

        if (!selectedOrder) {
            setFormError('Please select a sales order.')
            return
        }

        const selectedItems = getSelectedItems()

        if (selectedItems.length === 0) {
            setFormError('Please enter a dispatch quantity for at least one product.')
            return
        }

        for (const item of selectedItems) {
            if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
                setFormError('Dispatch quantities must be greater than zero.')
                return
            }

            if (item.quantity > item.remaining) {
                setFormError(
                    `Dispatch quantity cannot exceed the remaining quantity for ${item.product.name}.`,
                )
                return
            }

            const unit = item.product.unit?.toLowerCase()

            if (
                ['piece', 'pieces', 'box', 'boxes', 'pack', 'packs'].includes(unit) &&
                !Number.isInteger(item.quantity)
            ) {
                setFormError(
                    `${item.product.name} must have a whole-number dispatch quantity.`,
                )
                return
            }
        }

        const dispatchData = {
            salesOrder: selectedOrder._id,
            items: selectedItems.map((item) => ({
                product: item.product._id,
                quantity: item.quantity,
            })),
            courierCompany: form.courierCompany.trim(),
            trackingNumber: form.trackingNumber.trim(),
            vehicleNumber: form.vehicleNumber.trim(),
            expectedDeliveryDate: form.expectedDeliveryDate || null,
            deliveryAddress: form.deliveryAddress.trim(),
            deliveryNotes: form.deliveryNotes.trim(),
        }

        try {
            await onSubmit(dispatchData)

            setSelectedOrderId('')
            setQuantities({})
            setForm(initialForm)
            setFormError('')
        } catch (error) {
            setFormError(
                error.response?.data?.message ||
                'Unable to create dispatch. Please check the details and try again.',
            )
        }
    }

    const selectedItemCount = getSelectedItems().length

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close dispatch form"
                onClick={handleClose}
                disabled={saving}
                className="absolute inset-0 bg-black/40"
            />

            <div className="relative flex h-full w-full max-w-3xl flex-col bg-[var(--color-surface)] shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
                            <Truck size={22} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-[var(--color-text-primary)]">
                                Create Dispatch
                            </h2>
                            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                                Create a shipment from a confirmed sales order.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={saving}
                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                        aria-label="Close"
                    >
                        <X size={21} />
                    </button>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 space-y-6 overflow-y-auto p-6">
                        {formError && (
                            <div className="flex items-start gap-2 rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5 p-3 text-sm text-[var(--color-danger)]">
                                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                <span>{formError}</span>
                            </div>
                        )}

                        {/* Sales Order */}
                        <section>
                            <div className="mb-4 flex items-center gap-2">
                                <ShoppingCart
                                    size={18}
                                    className="text-[var(--color-primary)]"
                                />
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Sales Order Selection
                                </h3>
                            </div>

                            {loadingError && (
                                <div className="mb-3 rounded-lg bg-[var(--color-danger)]/5 p-3 text-sm text-[var(--color-danger)]">
                                    {loadingError}
                                </div>
                            )}

                            <label className="mb-2 block text-sm font-medium text-[var(--color-text-secondary)]">
                                Select Sales Order *
                            </label>

                            <select
                                value={selectedOrderId}
                                onChange={handleOrderChange}
                                disabled={loadingOrders || saving}
                                required
                                className={inputClass}
                            >
                                <option value="">
                                    {loadingOrders
                                        ? 'Loading sales orders...'
                                        : 'Choose a sales order'}
                                </option>

                                {salesOrders.map((order) => (
                                    <option key={order._id} value={order._id}>
                                        {order.salesOrderNumber} — {order.customerName}
                                    </option>
                                ))}
                            </select>

                            {!loadingOrders && salesOrders.length === 0 && (
                                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                                    No confirmed or partially dispatched sales orders are available.
                                </p>
                            )}

                            {selectedOrder && (
                                <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-[var(--color-text-secondary)]">
                                            Customer
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                                            {selectedOrder.customerName}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[var(--color-text-secondary)]">
                                            Phone
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                                            {selectedOrder.customerPhone || '—'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[var(--color-text-secondary)]">
                                            Order Date
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                                            {selectedOrder.orderDate
                                                ? new Date(selectedOrder.orderDate).toLocaleDateString('en-IN')
                                                : '—'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-[var(--color-text-secondary)]">
                                            Order Status
                                        </p>
                                        <p className="mt-1 text-sm font-semibold capitalize text-[var(--color-text-primary)]">
                                            {selectedOrder.status?.replaceAll('_', ' ')}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </section>

                        <div className="border-t border-[var(--color-border)]" />

                        {/* Products */}
                        <section>
                            <div className="mb-4 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Package
                                        size={18}
                                        className="text-[var(--color-primary)]"
                                    />
                                    <h3 className="font-semibold text-[var(--color-text-primary)]">
                                        Products to Dispatch
                                    </h3>
                                </div>

                                {selectedOrder && (
                                    <span className="text-xs text-[var(--color-text-secondary)]">
                                        {selectedItemCount} selected
                                    </span>
                                )}
                            </div>

                            {!selectedOrder ? (
                                <div className="rounded-xl border border-dashed border-[var(--color-border)] p-8 text-center">
                                    <Package
                                        size={30}
                                        className="mx-auto text-[var(--color-text-muted)]"
                                    />
                                    <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                                        Select a sales order to view its products.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {selectedOrder.items.map((item, index) => {
                                        const product = item.product
                                        const remaining = getRemainingQuantity(item)

                                        if (!product || remaining <= 0) return null

                                        return (
                                            <div
                                                key={product._id || index}
                                                className="rounded-xl border border-[var(--color-border)] p-4"
                                            >
                                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                                    <div className="min-w-0 flex-1">
                                                        <p className="font-semibold text-[var(--color-text-primary)]">
                                                            {product.name}
                                                        </p>
                                                        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                                            SKU: {product.sku || '—'}
                                                        </p>
                                                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--color-text-secondary)]">
                                                            <span>
                                                                Ordered: {item.quantity}
                                                            </span>
                                                            <span>
                                                                Dispatched: {item.dispatchedQuantity || 0}
                                                            </span>
                                                            <span className="font-semibold text-[var(--color-primary)]">
                                                                Remaining: {remaining}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="w-full sm:w-36">
                                                        <label
                                                            className="mb-1.5 block text-xs font-medium text-[var(--color-text-secondary)]"
                                                            htmlFor={`dispatch-quantity-${product._id}`}
                                                        >
                                                            Dispatch Quantity
                                                        </label>
                                                        <input
                                                            id={`dispatch-quantity-${product._id}`}
                                                            type="number"
                                                            min="0"
                                                            max={remaining}
                                                            step={
                                                                ['piece', 'pieces', 'box', 'boxes', 'pack', 'packs'].includes(
                                                                    product.unit?.toLowerCase(),
                                                                )
                                                                    ? '1'
                                                                    : 'any'
                                                            }
                                                            value={quantities[product._id] ?? ''}
                                                            onChange={(event) =>
                                                                handleQuantityChange(
                                                                    product._id,
                                                                    event.target.value,
                                                                )
                                                            }
                                                            disabled={saving}
                                                            placeholder="0"
                                                            className={inputClass}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}

                                    {selectedOrder.items.every(
                                        (item) => getRemainingQuantity(item) <= 0,
                                    ) && (
                                            <p className="rounded-lg bg-[var(--color-surface-secondary)] p-4 text-sm text-[var(--color-text-secondary)]">
                                                All products in this sales order have already been dispatched.
                                            </p>
                                        )}
                                </div>
                            )}
                        </section>

                        <div className="border-t border-[var(--color-border)]" />

                        {/* Courier Details */}
                        <section>
                            <div className="mb-4 flex items-center gap-2">
                                <Truck
                                    size={18}
                                    className="text-[var(--color-primary)]"
                                />
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Courier Details
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--color-text-secondary)]">
                                        Courier Company
                                    </label>
                                    <input
                                        type="text"
                                        value={form.courierCompany}
                                        onChange={(event) =>
                                            updateForm('courierCompany', event.target.value)
                                        }
                                        disabled={saving}
                                        placeholder="Enter courier company"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--color-text-secondary)]">
                                        Tracking Number
                                    </label>
                                    <input
                                        type="text"
                                        value={form.trackingNumber}
                                        onChange={(event) =>
                                            updateForm('trackingNumber', event.target.value)
                                        }
                                        disabled={saving}
                                        placeholder="Enter tracking number"
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-medium text-[var(--color-text-secondary)]">
                                        Vehicle Number
                                    </label>
                                    <div className="relative">
                                        <CarFront
                                            size={17}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                                        />
                                        <input
                                            type="text"
                                            value={form.vehicleNumber}
                                            onChange={(event) =>
                                                updateForm('vehicleNumber', event.target.value)
                                            }
                                            disabled={saving}
                                            placeholder="Enter vehicle registration number"
                                            className={`${inputClass} pl-10`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <div className="border-t border-[var(--color-border)]" />

                        {/* Delivery Details */}
                        <section>
                            <div className="mb-4 flex items-center gap-2">
                                <MapPin
                                    size={18}
                                    className="text-[var(--color-primary)]"
                                />
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Delivery Details
                                </h3>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--color-text-secondary)]">
                                        Expected Delivery Date
                                    </label>
                                    <div className="relative">
                                        <CalendarDays
                                            size={17}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                                        />
                                        <input
                                            type="date"
                                            value={form.expectedDeliveryDate}
                                            onChange={(event) =>
                                                updateForm(
                                                    'expectedDeliveryDate',
                                                    event.target.value,
                                                )
                                            }
                                            disabled={saving}
                                            className={`${inputClass} pl-10`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--color-text-secondary)]">
                                        Delivery Address
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={form.deliveryAddress}
                                        onChange={(event) =>
                                            updateForm('deliveryAddress', event.target.value)
                                        }
                                        disabled={saving}
                                        placeholder="Enter delivery address"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <div className="mb-2 flex items-center gap-2">
                                        <FileText
                                            size={17}
                                            className="text-[var(--color-text-secondary)]"
                                        />
                                        <label className="text-sm font-medium text-[var(--color-text-secondary)]">
                                            Delivery Notes
                                        </label>
                                    </div>
                                    <textarea
                                        rows={3}
                                        value={form.deliveryNotes}
                                        onChange={(event) =>
                                            updateForm('deliveryNotes', event.target.value)
                                        }
                                        disabled={saving}
                                        placeholder="Add delivery instructions or additional notes..."
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={saving}
                            className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving || loadingOrders || !selectedOrder}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving && (
                                <LoaderCircle size={17} className="animate-spin" />
                            )}
                            {saving ? 'Creating...' : 'Create Dispatch'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default DispatchForm

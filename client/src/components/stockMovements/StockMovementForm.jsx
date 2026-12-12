
import { useEffect, useState } from 'react'
import { X, ArrowDownToLine, ArrowUpFromLine, RefreshCw } from 'lucide-react'

import productService from '../../services/productService'

const MOVEMENT_OPTIONS = [
    { value: 'stock_in', label: 'Stock In' },
    { value: 'stock_out', label: 'Stock Out' },
    { value: 'return', label: 'Product Return' },
    { value: 'damaged', label: 'Damaged Stock' },
    { value: 'adjustment', label: 'Stock Adjustment' },
]

const createInitialForm = () => ({
    product: '',
    movementType: 'stock_in',
    quantity: '',
    newQuantity: '',
    reason: '',
    reference: '',
})

function StockMovementForm({
    open,
    onClose,
    onSubmit,
    saving = false,
    userRole = 'staff',
}) {
    const [form, setForm] = useState(createInitialForm)
    const [products, setProducts] = useState([])
    const [loadingProducts, setLoadingProducts] = useState(true)
    const [error, setError] = useState('')

    const canAdjustStock = ['admin', 'manager'].includes(userRole)

    useEffect(() => {
        let cancelled = false

        const loadProducts = async () => {
            try {
                const response = await productService.getProducts({
                    status: 'active',
                    limit: 100,
                })

                if (!cancelled) {
                    setProducts(response.data || [])
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load products.'
                    )
                }
            } finally {
                if (!cancelled) {
                    setLoadingProducts(false)
                }
            }
        }

        loadProducts()

        return () => {
            cancelled = true
        }
    }, [])



    if (!open) return null


    const handleChange = (event) => {
        const { name, value } = event.target

        setForm((current) => ({
            ...current,
            [name]: value,
        }))

        setError('')
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')

        if (!form.product) {
            setError('Please select a product.')
            return
        }

        if (
            form.movementType === 'adjustment' &&
            !canAdjustStock
        ) {
            setError('You do not have permission to adjust stock.')
            return
        }

        const isAdjustment = form.movementType === 'adjustment'
        const quantity = Number(form.quantity)
        const newQuantity = Number(form.newQuantity)

        if (isAdjustment) {
            if (
                form.newQuantity === '' ||
                !Number.isFinite(newQuantity) ||
                newQuantity < 0
            ) {
                setError('Enter a valid new quantity (zero or greater).')
                return
            }
        } else if (
            form.quantity === '' ||
            !Number.isFinite(quantity) ||
            quantity <= 0
        ) {
            setError('Quantity must be greater than zero.')
            return
        }

        const movementData = {
            product: form.product,
            reason: form.reason.trim(),
            reference: form.reference.trim(),
        }

        if (isAdjustment) {
            movementData.newQuantity = newQuantity
        } else {
            movementData.quantity = quantity
        }

        try {
            await onSubmit(form.movementType, movementData)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Failed to record stock movement.'
            )
        }
    }

    const selectedProduct = products.find(
        (product) => product._id === form.product
    )

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="stock-movement-title"
                className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
            >
                {/* Header */}
                <header className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <ArrowDownToLine size={22} />
                        </div>

                        <div>
                            <h2
                                id="stock-movement-title"
                                className="text-lg font-semibold text-[var(--color-text-primary)]"
                            >
                                Record Stock Movement
                            </h2>

                            <p className="text-xs text-[var(--color-text-muted)]">
                                Update product inventory.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </header>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">

                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}

                        {/* Movement type */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--color-text-primary)]">
                                Movement Type *
                            </label>

                            <select
                                name="movementType"
                                value={form.movementType}
                                onChange={handleChange}
                                disabled={saving}
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                            >
                                {MOVEMENT_OPTIONS
                                    .filter((option) =>
                                        option.value !== 'adjustment' ||
                                        canAdjustStock
                                    )
                                    .map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        {/* Product */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--color-text-primary)]">
                                Select Product *
                            </label>

                            <select
                                name="product"
                                value={form.product}
                                onChange={handleChange}
                                disabled={saving || loadingProducts}
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                            >
                                <option value="">
                                    {loadingProducts
                                        ? 'Loading products...'
                                        : 'Select a product'}
                                </option>

                                {products.map((product) => (
                                    <option
                                        key={product._id}
                                        value={product._id}
                                    >
                                        {product.name} ({product.sku})
                                    </option>
                                ))}
                            </select>

                            {!loadingProducts && products.length === 0 && (
                                <p className="text-xs text-amber-600">
                                    No active products available.
                                </p>
                            )}
                        </div>

                        {selectedProduct && (
                            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3">
                                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                    {selectedProduct.name}
                                </p>

                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                    SKU: {selectedProduct.sku || 'N/A'}
                                    {' · '}
                                    Unit: {selectedProduct.unit || 'piece'}
                                </p>
                            </div>
                        )}

                        {/* Quantity */}
                        {form.movementType === 'adjustment' ? (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-[var(--color-text-primary)]">
                                    New Total Quantity *
                                </label>

                                <input
                                    type="number"
                                    name="newQuantity"
                                    min="0"
                                    step="any"
                                    value={form.newQuantity}
                                    onChange={handleChange}
                                    placeholder="Enter corrected stock quantity"
                                    disabled={saving}
                                    className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                                />

                                <p className="text-xs text-[var(--color-text-muted)]">
                                    Enter the final physical stock quantity.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-[var(--color-text-primary)]">
                                    Quantity *
                                </label>

                                <input
                                    type="number"
                                    name="quantity"
                                    min="0.01"
                                    step="any"
                                    value={form.quantity}
                                    onChange={handleChange}
                                    placeholder="Enter quantity"
                                    disabled={saving}
                                    className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                                />
                            </div>
                        )}

                        {/* Reason */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--color-text-primary)]">
                                Reason
                            </label>

                            <textarea
                                name="reason"
                                value={form.reason}
                                onChange={handleChange}
                                rows={3}
                                maxLength={500}
                                placeholder="Enter reason for this movement..."
                                disabled={saving}
                                className="w-full resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                            />
                        </div>

                        {/* Reference */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--color-text-primary)]">
                                Reference Number
                            </label>

                            <input
                                type="text"
                                name="reference"
                                value={form.reference}
                                onChange={handleChange}
                                placeholder="e.g. INV-001 or REF-001"
                                disabled={saving}
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <footer className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] px-6 py-4 sm:flex-row sm:justify-end">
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
                            disabled={saving || loadingProducts || products.length === 0}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <>
                                    <RefreshCw size={17} className="animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <ArrowUpFromLine size={17} />
                                    Record Movement
                                </>
                            )}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    )
}

export default StockMovementForm

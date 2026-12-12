
import { useState } from 'react'
import { X, RefreshCw, Package, ArrowLeftRight } from 'lucide-react'

function InventoryAdjustmentModal({
    open,
    inventory,
    onClose,
    onSubmit,
    saving = false,
}) {
    const [newQuantity, setNewQuantity] = useState('')
    const [reason, setReason] = useState('')
    const [reference, setReference] = useState('')
    const [error, setError] = useState('')

    if (!open || !inventory) return null

    const product = inventory.product
    const currentQuantity = Number(inventory.quantity ?? 0)

    const wholeNumberUnits = ['piece', 'box', 'pack']
    const requiresWholeNumber = wholeNumberUnits.includes(product?.unit)

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')

        if (newQuantity === '') {
            setError('Please enter the new stock quantity.')
            return
        }

        const targetQuantity = Number(newQuantity)

        if (
            !Number.isFinite(targetQuantity) ||
            targetQuantity < 0 ||
            (requiresWholeNumber && !Number.isInteger(targetQuantity))
        ) {
            setError(
                requiresWholeNumber
                    ? 'Enter a valid whole number greater than or equal to zero.'
                    : 'Enter a valid quantity greater than or equal to zero.'
            )
            return
        }

        if (targetQuantity === currentQuantity) {
            setError('New quantity must be different from current quantity.')
            return
        }

        await onSubmit({
            product: product?._id || inventory.product,
            newQuantity: targetQuantity,
            reason: reason.trim(),
            reference: reference.trim(),
        })
    }

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 sm:p-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) {
                    onClose()
                }
            }}
        >
            <div className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]">
                                <ArrowLeftRight size={19} />
                            </div>

                            <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                                Adjust Stock
                            </h2>
                        </div>

                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            Update the available inventory quantity.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close adjustment modal"
                        className="rounded-lg p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">

                        {/* Product information */}
                        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                                <Package size={22} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                                    {product?.name || 'Product'}
                                </p>

                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                    SKU: {product?.sku || '—'}
                                </p>
                            </div>
                        </div>

                        {/* Current quantity */}
                        <div className="rounded-xl border border-[var(--color-border)] p-4">
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Current Available Quantity
                            </p>

                            <p className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {currentQuantity} {product?.unit || 'pieces'}
                            </p>
                        </div>

                        {/* New quantity */}
                        <div>
                            <label
                                htmlFor="inventory-new-quantity"
                                className="mb-2 block text-sm font-medium text-[var(--color-text-primary)]"
                            >
                                New Stock Quantity <span className="text-red-500">*</span>
                            </label>

                            <input
                                id="inventory-new-quantity"
                                type="number"
                                min="0"
                                step={requiresWholeNumber ? '1' : 'any'}
                                value={newQuantity}
                                onChange={(event) => {
                                    setNewQuantity(event.target.value)
                                    setError('')
                                }}
                                placeholder="Enter new quantity"
                                disabled={saving}
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)]"
                            />

                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                Enter the actual physical stock quantity.
                            </p>
                        </div>

                        {/* Reason */}
                        <div>
                            <label
                                htmlFor="inventory-adjustment-reason"
                                className="mb-2 block text-sm font-medium text-[var(--color-text-primary)]"
                            >
                                Reason
                            </label>

                            <textarea
                                id="inventory-adjustment-reason"
                                rows={3}
                                maxLength={500}
                                value={reason}
                                onChange={(event) => setReason(event.target.value)}
                                placeholder="Example: Physical stock verification"
                                disabled={saving}
                                className="w-full resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)]"
                            />
                        </div>

                        {/* Reference */}
                        <div>
                            <label
                                htmlFor="inventory-adjustment-reference"
                                className="mb-2 block text-sm font-medium text-[var(--color-text-primary)]"
                            >
                                Reference ID
                            </label>

                            <input
                                id="inventory-adjustment-reference"
                                type="text"
                                maxLength={100}
                                value={reference}
                                onChange={(event) => setReference(event.target.value)}
                                placeholder="Example: STK-ADJ-001"
                                disabled={saving}
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)]"
                            />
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
                    <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4 sm:flex-row sm:justify-end">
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
                            disabled={saving}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <>
                                    <RefreshCw size={16} className="animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                'Update Stock'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default InventoryAdjustmentModal

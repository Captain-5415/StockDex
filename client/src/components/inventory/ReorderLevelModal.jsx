
import { useState } from 'react'
import { X, RefreshCw, Package, AlertTriangle } from 'lucide-react'

function ReorderLevelModal({
    open,
    inventory,
    onClose,
    onSubmit,
    saving = false,
}) {
    const [reorderLevel, setReorderLevel] = useState(() =>
        String(inventory?.reorderLevel ?? inventory?.product?.reorderLevel ?? 10)
    )
    const [error, setError] = useState('')

    if (!open || !inventory) return null

    const product = inventory.product || {}
    const productId = product._id || inventory.product


    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')

        if (reorderLevel === '') {
            setError('Please enter a reorder level.')
            return
        }

        const value = Number(reorderLevel)

        if (!Number.isInteger(value) || value < 0) {
            setError('Reorder level must be a non-negative whole number.')
            return
        }

        await onSubmit({
            productId,
            reorderLevel: value,
        })
    }

    return (
        <div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) {
                    onClose()
                }
            }}
        >
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
                                <AlertTriangle size={19} />
                            </div>

                            <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                                Edit Reorder Level
                            </h2>
                        </div>

                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            Set the minimum stock threshold.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close reorder level modal"
                        className="rounded-lg p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-5 p-6">

                        {/* Product */}
                        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                                <Package size={22} />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                                    {product.name || 'Product'}
                                </p>

                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                    SKU: {product.sku || '—'}
                                </p>
                            </div>
                        </div>

                        {/* Reorder level */}
                        <div>
                            <label
                                htmlFor="inventory-reorder-level"
                                className="mb-2 block text-sm font-medium text-[var(--color-text-primary)]"
                            >
                                Reorder Level <span className="text-red-500">*</span>
                            </label>

                            <input
                                id="inventory-reorder-level"
                                type="number"
                                min="0"
                                step="1"
                                value={reorderLevel}
                                onChange={(event) => {
                                    setReorderLevel(event.target.value)
                                    setError('')
                                }}
                                disabled={saving}
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)]"
                            />

                            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                                Stock will be marked as low when the available quantity is at or below this level, provided it is above zero.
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
                                    Saving...
                                </>
                            ) : (
                                'Save Reorder Level'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default ReorderLevelModal

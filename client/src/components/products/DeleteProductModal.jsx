
import { useEffect, useState } from 'react'
import { X, Trash2, AlertTriangle, LoaderCircle } from 'lucide-react'

function DeleteProductModal({
    open,
    product,
    onClose,
    onConfirm,
    deleting = false,
}) {
    const [error, setError] = useState('')


    useEffect(() => {
        if (!open) return

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !deleting) {
                onClose()
            }
        }

        document.addEventListener('keydown', handleEscape)
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', handleEscape)
            document.body.style.overflow = ''
        }
    }, [open, onClose, deleting])

    if (!open || !product) return null

    const handleDelete = async () => {
        if (deleting) return

        setError('')

        try {
            await onConfirm(product)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to delete product. Please try again.'
            )
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <button
                type="button"
                aria-label="Close delete confirmation"
                disabled={deleting}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            <section
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-product-title"
                aria-describedby="delete-product-description"
                className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                        <AlertTriangle size={25} />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={deleting}
                        aria-label="Close"
                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* Content */}
                <div className="mt-5 space-y-3">
                    <h2
                        id="delete-product-title"
                        className="text-lg font-bold text-[var(--color-text-primary)]"
                    >
                        Delete Product?
                    </h2>

                    <p
                        id="delete-product-description"
                        className="text-sm leading-6 text-[var(--color-text-secondary)]"
                    >
                        Are you sure you want to delete this product? This
                        action cannot be undone.
                    </p>

                    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                        <p className="font-semibold text-[var(--color-text-primary)]">
                            {product.name}
                        </p>

                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                            SKU: {product.sku || '—'}
                        </p>
                    </div>

                    <div className="flex gap-2 rounded-lg bg-red-500/10 p-3 text-xs leading-5 text-red-600">
                        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                        <p>
                            Deleting this product may affect related inventory
                            and transaction records. Confirm that the backend
                            permits deletion before proceeding.
                        </p>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-[var(--color-danger)]"
                        >
                            {error}
                        </p>
                    )}
                </div>

                {/* Footer */}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={deleting}
                        className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {deleting ? (
                            <>
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2 size={17} />
                                Delete Product
                            </>
                        )}
                    </button>
                </div>
            </section>
        </div>
    )
}

export default DeleteProductModal

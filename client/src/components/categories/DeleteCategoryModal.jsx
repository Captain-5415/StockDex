
import { useEffect, useState } from 'react'
import { X, Trash2, AlertTriangle, LoaderCircle } from 'lucide-react'

function DeleteCategoryModal({
    open,
    category,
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

    if (!open || !category) return null

    const handleDelete = async () => {
        if (deleting) return

        setError('')

        try {
            await onConfirm(category)
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.message ||
                'Unable to delete category.'

            const linkedProducts = err.response?.data?.linkedProducts

            setError(
                linkedProducts > 0
                    ? `${message} ${linkedProducts} product(s) are linked to this category.`
                    : message
            )
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
                type="button"
                aria-label="Close delete confirmation"
                disabled={deleting}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-category-title"
                className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
            >
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-red-100 p-3 text-red-600">
                            <AlertTriangle size={23} />
                        </div>

                        <div>
                            <h2
                                id="delete-category-title"
                                className="text-lg font-semibold text-[var(--color-text-primary)]"
                            >
                                Delete Category
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                This action cannot be undone.
                            </p>
                        </div>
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

                <div className="my-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                    <p className="text-sm text-[var(--color-text-secondary)]">
                        You are about to delete:
                    </p>

                    <p className="mt-1 font-semibold text-[var(--color-text-primary)]">
                        {category.name}
                    </p>

                    {category.description && (
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                            {category.description}
                        </p>
                    )}
                </div>

                <p className="text-sm leading-6 text-[var(--color-text-secondary)]">
                    Are you sure you want to delete this category?
                    Categories linked to existing products cannot be deleted.
                    Reassign those products first.
                </p>

                {error && (
                    <div
                        role="alert"
                        className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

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
                                Delete Category
                            </>
                        )}
                    </button>
                </div>
            </section>
        </div>
    )
}

export default DeleteCategoryModal

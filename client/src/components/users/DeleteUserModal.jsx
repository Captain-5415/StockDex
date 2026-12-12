
import { useEffect, useState } from 'react'
import { X, Trash2, AlertTriangle, LoaderCircle } from 'lucide-react'

const DeleteUserModal = ({
    open,
    user,
    onClose,
    onConfirm,
    deleting = false,
}) => {
    const [error, setError] = useState('')

    useEffect(() => {
        if (!open) return undefined

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !deleting) onClose()
        }

        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener('keydown', handleEscape)
        }
    }, [open, deleting, onClose])

    if (!open || !user) return null

    const handleConfirm = async () => {
        setError('')

        try {
            await onConfirm(user._id)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Failed to delete user.'
            )
        }
    }

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !deleting) {
                    onClose()
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-user-title"
                className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
            >
                <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                        <Trash2 size={23} />
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={deleting}
                        aria-label="Close confirmation"
                        className="rounded-lg p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                <h2
                    id="delete-user-title"
                    className="mt-5 text-lg font-semibold text-[var(--color-text-primary)]"
                >
                    Delete User?
                </h2>

                <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
                    Are you sure you want to permanently delete{' '}
                    <span className="font-semibold text-[var(--color-text-primary)]">
                        {user.name}
                    </span>
                    ?
                </p>

                <div className="mt-4 flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                    <AlertTriangle
                        size={19}
                        className="mt-0.5 shrink-0 text-amber-500"
                    />

                    <p className="text-xs leading-5 text-[var(--color-text-secondary)]">
                        This action cannot be undone. The user account will be
                        permanently deleted, but existing inventory, purchase
                        orders, sales orders, and other business records will
                        be retained.
                    </p>
                </div>

                {error && (
                    <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-500">
                        {error}
                    </div>
                )}

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={deleting}
                        className="rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={deleting}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {deleting ? (
                            <>
                                <LoaderCircle size={16} className="animate-spin" />
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2 size={16} />
                                Confirm Delete
                            </>
                        )}
                    </button>
                </div>
            </section>
        </div>
    )
}

export default DeleteUserModal


import { useEffect, useState } from 'react'
import { X, Tags, Save, LoaderCircle } from 'lucide-react'

const initialForm = {
    name: '',
    description: '',
    status: 'active',
}

const getInitialForm = (category) => {
    if (!category) return { ...initialForm }

    return {
        name: category.name || '',
        description: category.description || '',
        status: category.status || 'active',
    }
}

const inputClass =
    'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)]'

const labelClass =
    'mb-1.5 block text-sm font-medium text-[var(--color-text-secondary)]'

function CategoryForm({
    open,
    category,
    onClose,
    onSubmit,
    saving = false,
}) {
    const [form, setForm] = useState(() => getInitialForm(category))
    const [errors, setErrors] = useState({})

    const isEditing = Boolean(category)

    // Handle Escape key and background scrolling
    useEffect(() => {
        if (!open) return

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !saving) {
                onClose()
            }
        }

        document.addEventListener('keydown', handleEscape)
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', handleEscape)
            document.body.style.overflow = ''
        }
    }, [open, onClose, saving])

    const handleChange = (event) => {
        const { name, value } = event.target

        setForm((current) => ({
            ...current,
            [name]: value,
        }))

        setErrors((current) => ({
            ...current,
            [name]: '',
        }))
    }

    const validate = () => {
        const nextErrors = {}

        const name = form.name.trim()

        if (!name) {
            nextErrors.name = 'Category name is required.'
        } else if (name.length < 2) {
            nextErrors.name =
                'Category name must contain at least 2 characters.'
        } else if (name.length > 50) {
            nextErrors.name =
                'Category name cannot exceed 50 characters.'
        }

        if (form.description.length > 300) {
            nextErrors.description =
                'Description cannot exceed 300 characters.'
        }

        if (!['active', 'inactive'].includes(form.status)) {
            nextErrors.status = 'Please select a valid status.'
        }

        setErrors(nextErrors)

        return Object.keys(nextErrors).length === 0
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (saving || !validate()) return

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
        }

        // The backend assigns active status to new categories.
        if (isEditing) {
            payload.status = form.status
        }

        await onSubmit(payload)
    }

    if (!open) return null

    return (
        <div className="fixed inset-0 z-50 flex justify-end">

            {/* Background overlay */}
            <button
                type="button"
                aria-label="Close category form"
                disabled={saving}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Form panel */}
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="category-form-title"
                className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
            >

                {/* Header */}
                <header className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-7">

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <Tags size={22} />
                        </div>

                        <div>
                            <h2
                                id="category-form-title"
                                className="text-lg font-semibold text-[var(--color-text-primary)]"
                            >
                                {isEditing
                                    ? 'Edit Category'
                                    : 'Add New Category'}
                            </h2>

                            <p className="text-xs text-[var(--color-text-muted)]">
                                {isEditing
                                    ? 'Update your category information.'
                                    : 'Create a new product category.'}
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
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-7">

                        {/* Category information */}
                        <section className="space-y-4">

                            <div>
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Category Information
                                </h3>

                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                    Enter the basic details of your category.
                                </p>
                            </div>

                            {/* Category name */}
                            <div>
                                <label
                                    htmlFor="category-name"
                                    className={labelClass}
                                >
                                    Category Name *
                                </label>

                                <input
                                    id="category-name"
                                    name="name"
                                    type="text"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Electronics"
                                    maxLength={50}
                                    autoFocus
                                    className={inputClass}
                                />

                                {errors.name && (
                                    <p className="mt-1 text-xs text-[var(--color-danger)]">
                                        {errors.name}
                                    </p>
                                )}

                                <p className="mt-1 text-right text-xs text-[var(--color-text-muted)]">
                                    {form.name.length}/50
                                </p>
                            </div>

                            {/* Description */}
                            <div>
                                <label
                                    htmlFor="category-description"
                                    className={labelClass}
                                >
                                    Description
                                </label>

                                <textarea
                                    id="category-description"
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Describe this category..."
                                    rows={5}
                                    maxLength={300}
                                    className={`${inputClass} resize-y`}
                                />

                                {errors.description && (
                                    <p className="mt-1 text-xs text-[var(--color-danger)]">
                                        {errors.description}
                                    </p>
                                )}

                                <p className="mt-1 text-right text-xs text-[var(--color-text-muted)]">
                                    {form.description.length}/300
                                </p>
                            </div>

                        </section>

                        {/* Status - edit only */}
                        {isEditing && (
                            <section className="space-y-3">

                                <div>
                                    <h3 className="font-semibold text-[var(--color-text-primary)]">
                                        Category Status
                                    </h3>

                                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                        Control whether this category is available.
                                    </p>
                                </div>

                                <div>
                                    <label
                                        htmlFor="category-status"
                                        className={labelClass}
                                    >
                                        Status
                                    </label>

                                    <select
                                        id="category-status"
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                        className={inputClass}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>

                                    {errors.status && (
                                        <p className="mt-1 text-xs text-[var(--color-danger)]">
                                            {errors.status}
                                        </p>
                                    )}
                                </div>

                            </section>
                        )}

                    </div>

                    {/* Footer */}
                    <footer className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">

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
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <>
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={17} />
                                    {isEditing
                                        ? 'Update Category'
                                        : 'Save Category'}
                                </>
                            )}
                        </button>

                    </footer>
                </form>
            </section>
        </div>
    )
}

export default CategoryForm

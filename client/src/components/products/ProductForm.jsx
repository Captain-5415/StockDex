
import { useEffect, useState } from 'react'
import { X, Package, Save, LoaderCircle } from 'lucide-react'
import categoryService from '../../services/categoryService'

const initialForm = {
    name: '',
    sku: '',
    description: '',
    category: '',
    brand: '',
    unit: 'piece',
    costPrice: '',
    sellingPrice: '',
    reorderLevel: 10,
    barcode: '',
    imageUrl: '',
    status: 'active',
}

const getInitialForm = (product) => {
    if (!product) return { ...initialForm }

    return {
        name: product.name || '',
        sku: product.sku || '',
        description: product.description || '',
        category: product.category?._id || product.category || '',
        brand: product.brand || '',
        unit: product.unit || 'piece',
        costPrice: product.costPrice ?? '',
        sellingPrice: product.sellingPrice ?? '',
        reorderLevel: product.reorderLevel ?? 10,
        barcode: product.barcode || '',
        imageUrl: product.imageUrl || '',
        status: product.status || 'active',
    }
}

const inputClass =
    'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)]'

const labelClass =
    'mb-1.5 block text-sm font-medium text-[var(--color-text-secondary)]'

function ProductForm({
    open,
    product,
    onClose,
    onSubmit,
    saving = false,
}) {
    const [form, setForm] = useState(() => getInitialForm(product))
    const [categories, setCategories] = useState([])
    const [loadingCategories, setLoadingCategories] = useState(false)
    const [categoryError, setCategoryError] = useState('')
    const [errors, setErrors] = useState({})

    const isEditing = Boolean(product)

    useEffect(() => {
        if (!open) return

        let cancelled = false

        const loadCategories = async () => {
            setLoadingCategories(true)
            setCategoryError('')

            try {
                const response = await categoryService.getCategories({
                    status: 'active',
                    limit: 100,
                })

                if (!cancelled) {
                    setCategories(response.data || [])
                }
            } catch (error) {
                if (!cancelled) {
                    setCategoryError(
                        error.response?.data?.message ||
                        'Unable to load categories. Please try again.',
                    )
                }
            } finally {
                if (!cancelled) setLoadingCategories(false)
            }
        }

        
        loadCategories()

        return () => {
            cancelled = true
        }
    }, [open, product])

    useEffect(() => {
        if (!open) return

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !saving) onClose()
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

        if (!form.name.trim()) {
            nextErrors.name = 'Product name is required.'
        } else if (form.name.trim().length < 2) {
            nextErrors.name = 'Product name must have at least 2 characters.'
        } else if (form.name.trim().length > 100) {
            nextErrors.name = 'Product name cannot exceed 100 characters.'
        }

        if (!form.sku.trim()) {
            nextErrors.sku = 'SKU is required.'
        }

        if (!form.category) {
            nextErrors.category = 'Please select a category.'
        }

        if (form.costPrice === '' || Number(form.costPrice) < 0) {
            nextErrors.costPrice = 'Enter a valid cost price.'
        }

        if (form.sellingPrice === '' || Number(form.sellingPrice) < 0) {
            nextErrors.sellingPrice = 'Enter a valid selling price.'
        }

        if (
            form.costPrice !== '' &&
            !Number.isFinite(Number(form.costPrice))
        ) {
            nextErrors.costPrice = 'Cost price must be a valid number.'
        }

        if (
            form.sellingPrice !== '' &&
            !Number.isFinite(Number(form.sellingPrice))
        ) {
            nextErrors.sellingPrice = 'Selling price must be a valid number.'
        }

        if (
            form.reorderLevel === '' ||
            !Number.isFinite(Number(form.reorderLevel)) ||
            Number(form.reorderLevel) < 0
        ) {
            nextErrors.reorderLevel = 'Enter a valid reorder level.'
        }

        if (form.description.length > 1000) {
            nextErrors.description = 'Description cannot exceed 1000 characters.'
        }

        if (form.imageUrl.trim()) {
            try {
                const url = new URL(form.imageUrl.trim())
                if (!['http:', 'https:'].includes(url.protocol)) {
                    nextErrors.imageUrl = 'Enter a valid HTTP or HTTPS image URL.'
                }
            } catch {
                nextErrors.imageUrl = 'Enter a valid image URL.'
            }
        }

        setErrors(nextErrors)
        return Object.keys(nextErrors).length === 0
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!validate()) return

        const payload = {
            ...form,
            name: form.name.trim(),
            sku: form.sku.trim().toUpperCase(),
            description: form.description.trim(),
            brand: form.brand.trim(),
            costPrice: Number(form.costPrice),
            sellingPrice: Number(form.sellingPrice),
            reorderLevel: Number(form.reorderLevel),
            barcode: form.barcode.trim(),
            imageUrl: form.imageUrl.trim(),
        }

        if (!isEditing) delete payload.status

        await onSubmit(payload)
    }

    if (!open) return null

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close product form"
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-form-title"
                className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
            >
                <header className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <Package size={22} />
                        </div>

                        <div>
                            <h2
                                id="product-form-title"
                                className="text-lg font-semibold text-[var(--color-text-primary)]"
                            >
                                {isEditing ? 'Edit Product' : 'Add New Product'}
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                {isEditing
                                    ? 'Update your product information.'
                                    : 'Add a new product to your inventory.'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] hover:text-white disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </header>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                    noValidate
                >
                    <div className="flex-1 space-y-7 overflow-y-auto px-5 py-6 sm:px-7">
                        <section className="space-y-4">
                            <div>
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Product Information
                                </h3>
                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                    Basic details to identify your product.
                                </p>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="product-name">
                                    Product Name *
                                </label>
                                <input
                                    id="product-name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Dell Wireless Mouse"
                                    maxLength={100}
                                    className={inputClass}
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-[var(--color-danger)]">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="product-sku">
                                        SKU *
                                    </label>
                                    <input
                                        id="product-sku"
                                        name="sku"
                                        value={form.sku}
                                        onChange={handleChange}
                                        placeholder="STK-MOU-001"
                                        maxLength={50}
                                        className={inputClass}
                                    />
                                    {errors.sku && (
                                        <p className="mt-1 text-xs text-[var(--color-danger)]">
                                            {errors.sku}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass} htmlFor="product-category">
                                        Category *
                                    </label>
                                    <select
                                        id="product-category"
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        disabled={loadingCategories}
                                        className={inputClass}
                                    >
                                        <option value="">
                                            {loadingCategories
                                                ? 'Loading categories...'
                                                : 'Select category'}
                                        </option>
                                        {categories.map((category) => (
                                            <option key={category._id} value={category._id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.category && (
                                        <p className="mt-1 text-xs text-[var(--color-danger)]">
                                            {errors.category}
                                        </p>
                                    )}
                                    {categoryError && (
                                        <p className="mt-1 text-xs text-[var(--color-danger)]">
                                            {categoryError}
                                        </p>
                                    )}
                                    {!loadingCategories &&
                                        !categoryError &&
                                        categories.length === 0 && (
                                            <p className="mt-1 text-xs text-[var(--color-warning)]">
                                                No active categories found. Create a category first.
                                            </p>
                                        )}
                                </div>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="product-brand">
                                    Brand
                                </label>
                                <input
                                    id="product-brand"
                                    name="brand"
                                    value={form.brand}
                                    onChange={handleChange}
                                    placeholder="e.g. Dell"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="product-description">
                                    Description
                                </label>
                                <textarea
                                    id="product-description"
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Enter product description..."
                                    rows={3}
                                    maxLength={1000}
                                    className={`${inputClass} resize-y`}
                                />
                                <div className="mt-1 flex justify-between">
                                    {errors.description ? (
                                        <p className="text-xs text-[var(--color-danger)]">
                                            {errors.description}
                                        </p>
                                    ) : (
                                        <span />
                                    )}
                                    <span className="text-xs text-[var(--color-text-muted)]">
                                        {form.description.length}/1000
                                    </span>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-4">
                            <div>
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Pricing & Inventory
                                </h3>
                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                    Set prices and stock alert preferences.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="product-cost">
                                        Cost Price (₹) *
                                    </label>
                                    <input
                                        id="product-cost"
                                        type="number"
                                        name="costPrice"
                                        min="0"
                                        step="0.01"
                                        value={form.costPrice}
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        className={inputClass}
                                    />
                                    {errors.costPrice && (
                                        <p className="mt-1 text-xs text-[var(--color-danger)]">
                                            {errors.costPrice}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass} htmlFor="product-selling">
                                        Selling Price (₹) *
                                    </label>
                                    <input
                                        id="product-selling"
                                        type="number"
                                        name="sellingPrice"
                                        min="0"
                                        step="0.01"
                                        value={form.sellingPrice}
                                        onChange={handleChange}
                                        placeholder="0.00"
                                        className={inputClass}
                                    />
                                    {errors.sellingPrice && (
                                        <p className="mt-1 text-xs text-[var(--color-danger)]">
                                            {errors.sellingPrice}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="product-unit">
                                        Unit
                                    </label>
                                    <select
                                        id="product-unit"
                                        name="unit"
                                        value={form.unit}
                                        onChange={handleChange}
                                        className={inputClass}
                                    >
                                        {['piece', 'kg', 'gram', 'liter', 'meter', 'box', 'pack'].map(
                                            (unit) => (
                                                <option key={unit} value={unit}>
                                                    {unit.charAt(0).toUpperCase() + unit.slice(1)}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </div>

                                <div>
                                    <label className={labelClass} htmlFor="product-reorder">
                                        Reorder Level
                                    </label>
                                    <input
                                        id="product-reorder"
                                        type="number"
                                        name="reorderLevel"
                                        min="0"
                                        value={form.reorderLevel}
                                        onChange={handleChange}
                                        className={inputClass}
                                    />
                                    {errors.reorderLevel && (
                                        <p className="mt-1 text-xs text-[var(--color-danger)]">
                                            {errors.reorderLevel}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                        <section className="space-y-4">
                            <div>
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Additional Details
                                </h3>
                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                    Optional product identification and display information.
                                </p>
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="product-barcode">
                                    Barcode
                                </label>
                                <input
                                    id="product-barcode"
                                    name="barcode"
                                    value={form.barcode}
                                    onChange={handleChange}
                                    placeholder="Enter barcode"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass} htmlFor="product-image">
                                    Image URL
                                </label>
                                <input
                                    id="product-image"
                                    name="imageUrl"
                                    type="url"
                                    value={form.imageUrl}
                                    onChange={handleChange}
                                    placeholder="https://example.com/product.jpg"
                                    className={inputClass}
                                />
                                {errors.imageUrl && (
                                    <p className="mt-1 text-xs text-[var(--color-danger)]">
                                        {errors.imageUrl}
                                    </p>
                                )}
                            </div>

                            {form.imageUrl && !errors.imageUrl && (
                                <div className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] p-3">
                                    <img
                                        src={form.imageUrl}
                                        alt="Product preview"
                                        className="h-16 w-16 rounded-lg border border-[var(--color-border)] object-cover"
                                        onError={(event) => {
                                            event.currentTarget.style.display = 'none'
                                        }}
                                    />
                                    <span className="text-xs text-[var(--color-text-secondary)]">
                                        Image preview
                                    </span>
                                </div>
                            )}

                            {isEditing && (
                                <div>
                                    <label className={labelClass} htmlFor="product-status">
                                        Product Status
                                    </label>
                                    <select
                                        id="product-status"
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                        className={inputClass}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                            )}
                        </section>
                    </div>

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
                            disabled={saving || loadingCategories || categories.length === 0}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <>
                                    <LoaderCircle size={17} className="animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={17} />
                                    {isEditing ? 'Update Product' : 'Save Product'}
                                </>
                            )}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    )
}

export default ProductForm

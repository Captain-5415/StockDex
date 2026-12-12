
import { useEffect, useMemo, useState } from 'react'
import {
    X,
    Plus,
    Trash2,
    ShoppingCart,
    User,
    Package,
    CalendarDays,
    FileText,
    AlertCircle,
    LoaderCircle,
} from 'lucide-react'
import productService from '../../services/productService'

const initialItem = {
    product: '',
    quantity: '1',
    taxRate: '0',
    discount: '0',
}

const initialForm = {
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    expectedDeliveryDate: '',
    notes: '',
}

const round = (value) => Math.round((value + Number.EPSILON) * 100) / 100

const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(value || 0)

const inputClass =
    'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-soft)]'

const labelClass =
    'mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]'

function SalesOrderForm({ open, onClose, onSubmit, saving = false }) {
    const [form, setForm] = useState(initialForm)
    const [items, setItems] = useState([{ ...initialItem }])
    const [products, setProducts] = useState([])
    const [loadingProducts, setLoadingProducts] = useState(false)
    const [productError, setProductError] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        if (!open) return undefined

        let cancelled = false

        const loadProducts = async () => {
            setLoadingProducts(true)
            setProductError('')

            try {
                const response = await productService.getProducts({
                    status: 'active',
                    limit: 100,
                })

                const productList = Array.isArray(response?.data)
                    ? response.data
                    : Array.isArray(response?.products)
                        ? response.products
                        : []

                if (!cancelled) {
                    setProducts(productList.filter((product) => product.status !== 'inactive'))
                }
            } catch (err) {
                if (!cancelled) {
                    setProductError(
                        err.response?.data?.message || 'Unable to load products. Please try again.',
                    )
                }
            } finally {
                if (!cancelled) setLoadingProducts(false)
            }
        }

        loadProducts()

        return () => {
            cancelled = true
        }
    }, [open])

    useEffect(() => {
        if (!open) return undefined

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !saving) onClose()
        }

        document.addEventListener('keydown', handleEscape)
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', handleEscape)
            document.body.style.overflow = ''
        }
    }, [open, saving, onClose])

    const selectedProducts = useMemo(
        () => items.map((item) => item.product).filter(Boolean),
        [items],
    )

    const totals = useMemo(() => {
        let subtotal = 0
        let discountAmount = 0
        let taxAmount = 0
        let grandTotal = 0

        items.forEach((item) => {
            const product = products.find((entry) => entry._id === item.product)
            if (!product) return

            const quantity = Number(item.quantity) || 0
            const unitPrice = Number(product.sellingPrice) || 0
            const discount = Number(item.discount) || 0
            const taxRate = Number(item.taxRate) || 0

            const itemSubtotal = unitPrice * quantity
            const taxableAmount = Math.max(0, itemSubtotal - discount)
            const itemTax = taxableAmount * taxRate / 100

            subtotal += itemSubtotal
            discountAmount += discount
            taxAmount += itemTax
            grandTotal += taxableAmount + itemTax
        })

        return {
            subtotal: round(subtotal),
            discountAmount: round(discountAmount),
            taxAmount: round(taxAmount),
            grandTotal: round(grandTotal),
        }
    }, [items, products])

    if (!open) return null

    const updateForm = (field, value) => {
        setForm((current) => ({ ...current, [field]: value }))
        setError('')
    }

    const updateItem = (index, field, value) => {
        setItems((current) =>
            current.map((item, itemIndex) =>
                itemIndex === index ? { ...item, [field]: value } : item,
            ),
        )
        setError('')
    }

    const addItem = () => {
        setItems((current) => [...current, { ...initialItem }])
        setError('')
    }

    const removeItem = (index) => {
        setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))
        setError('')
    }

    const handleProductChange = (index, productId) => {
        if (
            productId &&
            items.some((item, itemIndex) => itemIndex !== index && item.product === productId)
        ) {
            setError('A product can only be added once. Update its quantity instead.')
            return
        }

        updateItem(index, 'product', productId)
    }

    const validateForm = () => {
        if (form.customerName.trim().length < 2) {
            return 'Customer name must contain at least 2 characters.'
        }

        if (!form.customerPhone.trim()) {
            return 'Please enter the customer phone number.'
        }

        if (items.length === 0 || items.some((item) => !item.product)) {
            return 'Please select a product for every order item.'
        }

        for (const item of items) {
            const product = products.find((entry) => entry._id === item.product)
            const quantity = Number(item.quantity)
            const discount = Number(item.discount)
            const taxRate = Number(item.taxRate)

            if (!product) return 'Please select a valid product.'
            if (!Number.isFinite(quantity) || quantity <= 0) {
                return `Enter a valid quantity for ${product.name}.`
            }

            if (
                ['piece', 'box', 'pack'].includes(product.unit) &&
                !Number.isInteger(quantity)
            ) {
                return `${product.name} requires a whole-number quantity.`
            }

            if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) {
                return `Tax rate for ${product.name} must be between 0 and 100.`
            }

            if (!Number.isFinite(discount) || discount < 0) {
                return `Enter a valid discount for ${product.name}.`
            }

            if (discount > Number(product.sellingPrice) * quantity) {
                return `Discount cannot exceed the item subtotal for ${product.name}.`
            }
        }

        return ''
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        const validationError = validateForm()
        if (validationError) {
            setError(validationError)
            return
        }

        setError('')

        const payload = {
            customerName: form.customerName.trim(),
            customerPhone: form.customerPhone.trim(),
            customerEmail: form.customerEmail.trim(),
            customerAddress: form.customerAddress.trim(),
            expectedDeliveryDate: form.expectedDeliveryDate || null,
            notes: form.notes.trim(),
            items: items.map((item) => ({
                product: item.product,
                quantity: Number(item.quantity),
                taxRate: Number(item.taxRate),
                discount: Number(item.discount),
            })),
        }

        try {
            await onSubmit(payload)
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Unable to create sales order.')
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <button
                type="button"
                aria-label="Close sales order form"
                className="absolute inset-0 bg-black/40"
                onClick={() => !saving && onClose()}
            />

            <div className="relative flex h-full w-full max-w-3xl flex-col bg-[var(--color-surface)] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
                            <ShoppingCart size={21} />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                                Create Sales Order
                            </h2>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                Enter customer and order details
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                    <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
                        {error && (
                            <div className="flex items-start gap-2 rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5 p-3 text-sm text-[var(--color-danger)]">
                                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <section>
                            <div className="mb-4 flex items-center gap-2">
                                <User size={18} className="text-[var(--color-primary)]" />
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Customer Information
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>Customer Name *</label>
                                    <input
                                        className={inputClass}
                                        value={form.customerName}
                                        onChange={(event) => updateForm('customerName', event.target.value)}
                                        placeholder="Enter customer name"
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Phone Number *</label>
                                    <input
                                        className={inputClass}
                                        value={form.customerPhone}
                                        onChange={(event) => updateForm('customerPhone', event.target.value)}
                                        placeholder="Enter phone number"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Email Address</label>
                                    <input
                                        type="email"
                                        className={inputClass}
                                        value={form.customerEmail}
                                        onChange={(event) => updateForm('customerEmail', event.target.value)}
                                        placeholder="customer@example.com"
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Expected Delivery Date</label>
                                    <input
                                        type="date"
                                        className={inputClass}
                                        value={form.expectedDeliveryDate}
                                        onChange={(event) =>
                                            updateForm('expectedDeliveryDate', event.target.value)
                                        }
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Customer Address</label>
                                    <textarea
                                        className={inputClass}
                                        rows={2}
                                        value={form.customerAddress}
                                        onChange={(event) =>
                                            updateForm('customerAddress', event.target.value)
                                        }
                                        placeholder="Enter delivery address"
                                    />
                                </div>
                            </div>
                        </section>

                        <div className="border-t border-[var(--color-border)]" />

                        <section>
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <Package size={18} className="text-[var(--color-primary)]" />
                                    <h3 className="font-semibold text-[var(--color-text-primary)]">
                                        Products & Pricing
                                    </h3>
                                </div>

                                <button
                                    type="button"
                                    onClick={addItem}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)]"
                                >
                                    <Plus size={16} />
                                    Add Product
                                </button>
                            </div>

                            {productError && (
                                <p className="mb-3 text-sm text-[var(--color-danger)]">
                                    {productError}
                                </p>
                            )}

                            {loadingProducts ? (
                                <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] p-8 text-sm text-[var(--color-text-secondary)]">
                                    <LoaderCircle size={18} className="animate-spin" />
                                    Loading products...
                                </div>
                            ) : products.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-[var(--color-border)] p-6 text-center text-sm text-[var(--color-text-secondary)]">
                                    No active products available. Add an active product before creating a sales order.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {items.map((item, index) => {
                                        const product = products.find(
                                            (entry) => entry._id === item.product,
                                        )
                                        const itemSubtotal =
                                            (Number(product?.sellingPrice) || 0) *
                                            (Number(item.quantity) || 0)
                                        const itemDiscount = Number(item.discount) || 0
                                        const taxable = Math.max(0, itemSubtotal - itemDiscount)
                                        const itemTax =
                                            taxable * (Number(item.taxRate) || 0) / 100
                                        const itemTotal = round(taxable + itemTax)

                                        return (
                                            <div
                                                key={index}
                                                className="rounded-xl border border-[var(--color-border)] p-4"
                                            >
                                                <div className="mb-4 flex items-center justify-between">
                                                    <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                        Item {index + 1}
                                                    </p>

                                                    {items.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => removeItem(index)}
                                                            className="rounded-lg p-2 text-[var(--color-danger)] transition hover:bg-[var(--color-danger)]/10"
                                                            aria-label={`Remove item ${index + 1}`}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="space-y-4">
                                                    <div>
                                                        <label className={labelClass}>Product *</label>
                                                        <select
                                                            className={inputClass}
                                                            value={item.product}
                                                            onChange={(event) =>
                                                                handleProductChange(index, event.target.value)
                                                            }
                                                            required
                                                        >
                                                            <option value="">Select a product</option>
                                                            {products.map((entry) => (
                                                                <option
                                                                    key={entry._id}
                                                                    value={entry._id}
                                                                    disabled={selectedProducts.includes(entry._id) && item.product !== entry._id}
                                                                >
                                                                    {entry.name} ({entry.sku})
                                                                </option>
                                                            ))}
                                                        </select>
                                                        {product && (
                                                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                                Unit: {product.unit || 'piece'}
                                                                {product.brand ? ` • ${product.brand}` : ''}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                        <div>
                                                            <label className={labelClass}>Quantity *</label>
                                                            <input
                                                                type="number"
                                                                min={
                                                                    product && ['piece', 'box', 'pack'].includes(product.unit)
                                                                        ? '1'
                                                                        : '0.01'
                                                                }
                                                                step={
                                                                    product && ['piece', 'box', 'pack'].includes(product.unit)
                                                                        ? '1'
                                                                        : 'any'
                                                                }
                                                                className={inputClass}
                                                                value={item.quantity}
                                                                onChange={(event) =>
                                                                    updateItem(index, 'quantity', event.target.value)
                                                                }
                                                                required
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className={labelClass}>Unit Selling Price</label>
                                                            <input
                                                                className={`${inputClass} cursor-not-allowed bg-[var(--color-surface-secondary)]`}
                                                                value={
                                                                    product
                                                                        ? formatCurrency(product.sellingPrice)
                                                                        : 'Select a product'
                                                                }
                                                                readOnly
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className={labelClass}>Discount (₹)</label>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
                                                                className={inputClass}
                                                                value={item.discount}
                                                                onChange={(event) =>
                                                                    updateItem(index, 'discount', event.target.value)
                                                                }
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className={labelClass}>Tax Rate (%)</label>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                max="100"
                                                                step="0.01"
                                                                className={inputClass}
                                                                value={item.taxRate}
                                                                onChange={(event) =>
                                                                    updateItem(index, 'taxRate', event.target.value)
                                                                }
                                                            />
                                                        </div>
                                                    </div>

                                                    {product && (
                                                        <div className="rounded-lg bg-[var(--color-surface-secondary)] p-3">
                                                            <div className="flex justify-between text-sm text-[var(--color-text-secondary)]">
                                                                <span>Item Subtotal</span>
                                                                <span>{formatCurrency(itemSubtotal)}</span>
                                                            </div>
                                                            <div className="mt-1 flex justify-between text-sm text-[var(--color-text-secondary)]">
                                                                <span>Tax</span>
                                                                <span>{formatCurrency(itemTax)}</span>
                                                            </div>
                                                            <div className="mt-2 flex justify-between border-t border-[var(--color-border)] pt-2 text-sm font-semibold text-[var(--color-text-primary)]">
                                                                <span>Item Total</span>
                                                                <span>{formatCurrency(itemTotal)}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </section>

                        <div className="border-t border-[var(--color-border)]" />

                        <section>
                            <div className="mb-4 flex items-center gap-2">
                                <CalendarDays size={18} className="text-[var(--color-primary)]" />
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Order Summary
                                </h3>
                            </div>

                            <div className="space-y-2 rounded-xl border border-[var(--color-border)] p-4">
                                <div className="flex justify-between text-sm text-[var(--color-text-secondary)]">
                                    <span>Subtotal</span>
                                    <span>{formatCurrency(totals.subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-[var(--color-text-secondary)]">
                                    <span>Discount</span>
                                    <span>- {formatCurrency(totals.discountAmount)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-[var(--color-text-secondary)]">
                                    <span>Tax</span>
                                    <span>{formatCurrency(totals.taxAmount)}</span>
                                </div>
                                <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-bold text-[var(--color-text-primary)]">
                                    <span>Grand Total</span>
                                    <span className="text-[var(--color-primary)]">
                                        {formatCurrency(totals.grandTotal)}
                                    </span>
                                </div>
                            </div>
                        </section>

                        <section>
                            <div className="mb-3 flex items-center gap-2">
                                <FileText size={18} className="text-[var(--color-primary)]" />
                                <h3 className="font-semibold text-[var(--color-text-primary)]">
                                    Additional Notes
                                </h3>
                            </div>
                            <textarea
                                className={inputClass}
                                rows={3}
                                value={form.notes}
                                onChange={(event) => updateForm('notes', event.target.value)}
                                placeholder="Add any additional order notes..."
                            />
                        </section>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving || loadingProducts || products.length === 0}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving && <LoaderCircle size={17} className="animate-spin" />}
                            {saving ? 'Creating...' : 'Create Sales Order'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default SalesOrderForm

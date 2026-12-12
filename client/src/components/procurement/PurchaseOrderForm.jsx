
import { useEffect, useState } from 'react'
import {
    X,
    Save,
    Plus,
    Trash2,
    ShoppingCart,
    Building2,
    Package,
    CalendarDays,
    Calculator,
    Loader2,
    AlertCircle,
} from 'lucide-react'

import productService from '../../services/productService'
import vendorService from '../../services/vendorService'

const initialForm = {
    vendor: '',
    expectedDeliveryDate: '',
    notes: '',
    items: [
        {
            product: '',
            quantity: '1',
            unitPrice: '',
            taxRate: '0',
            discount: '0',
        },
    ],
}

const wholeNumberUnits = ['piece', 'box', 'pack']

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(amount)

const calculateItem = (item) => {
    const quantity = Number(item.quantity) || 0
    const unitPrice = Number(item.unitPrice) || 0
    const taxRate = Number(item.taxRate) || 0
    const discount = Number(item.discount) || 0

    const subtotal = quantity * unitPrice
    const tax = subtotal * taxRate / 100

    return {
        subtotal,
        tax,
        discount,
        total: subtotal + tax - discount,
    }
}

const PurchaseOrderForm = ({
    open,
    onClose,
    onSubmit,
    saving = false,
}) => {
    const [formData, setFormData] = useState(() => ({
        ...initialForm,
        items: initialForm.items.map((item) => ({ ...item })),
    }))

    const [vendors, setVendors] = useState([])
    const [products, setProducts] = useState([])
    const [loadingOptions, setLoadingOptions] = useState(true)
    const [loadingError, setLoadingError] = useState('')
    const [errors, setErrors] = useState({})

    useEffect(() => {
        if (!open) return undefined

        let active = true

        const loadOptions = async () => {
            try {
                const [vendorResponse, productResponse] = await Promise.all([
                    vendorService.getVendors({
                        status: 'active',
                        page: 1,
                        limit: 100,
                    }),
                    productService.getProducts({
                        status: 'active',
                        page: 1,
                        limit: 100,
                    }),
                ])

                if (!active) return

                setVendors(vendorResponse.data || [])
                setProducts(productResponse.data || [])
                setLoadingError('')
            } catch (error) {
                if (!active) return

                setLoadingError(
                    error.response?.data?.message ||
                    'Failed to load vendors and products.'
                )
            } finally {
                if (active) {
                    setLoadingOptions(false)
                }
            }
        }

        loadOptions()

        return () => {
            active = false
        }
    }, [open])

    useEffect(() => {
        if (!open) return undefined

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
    }, [open, saving, onClose])

    if (!open) return null

    const handleFieldChange = (event) => {
        const { name, value } = event.target

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }))

        setErrors((previous) => ({
            ...previous,
            [name]: '',
        }))
    }

    const handleItemChange = (index, field, value) => {
        setFormData((previous) => ({
            ...previous,
            items: previous.items.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, [field]: value }
                    : item
            ),
        }))

        setErrors((previous) => ({
            ...previous,
            [`item-${index}-${field}`]: '',
        }))
    }

    const handleProductChange = (index, productId) => {
        const selectedProduct = products.find(
            (product) => product._id === productId
        )

        setFormData((previous) => ({
            ...previous,
            items: previous.items.map((item, itemIndex) =>
                itemIndex === index
                    ? {
                        ...item,
                        product: productId,
                        unitPrice: selectedProduct
                            ? String(selectedProduct.costPrice ?? 0)
                            : '',
                        quantity: '1',
                    }
                    : item
            ),
        }))

        setErrors((previous) => ({
            ...previous,
            [`item-${index}-product`]: '',
        }))
    }

    const addItem = () => {
        setFormData((previous) => ({
            ...previous,
            items: [
                ...previous.items,
                {
                    product: '',
                    quantity: '1',
                    unitPrice: '',
                    taxRate: '0',
                    discount: '0',
                },
            ],
        }))
    }

    const removeItem = (index) => {
        setFormData((previous) => ({
            ...previous,
            items: previous.items.filter(
                (_, itemIndex) => itemIndex !== index
            ),
        }))

        setErrors({})
    }

    const totals = formData.items.reduce(
        (result, item) => {
            const calculated = calculateItem(item)

            return {
                subtotal: result.subtotal + calculated.subtotal,
                tax: result.tax + calculated.tax,
                discount: result.discount + calculated.discount,
                grandTotal: result.grandTotal + calculated.total,
            }
        },
        {
            subtotal: 0,
            tax: 0,
            discount: 0,
            grandTotal: 0,
        }
    )

    const validate = () => {
        const newErrors = {}

        if (!formData.vendor) {
            newErrors.vendor = 'Please select a vendor.'
        }

        if (!formData.items.length) {
            newErrors.items = 'Add at least one product.'
        }

        const selectedProducts = formData.items.map(
            (item) => item.product
        )

        if (new Set(selectedProducts.filter(Boolean)).size !==
            selectedProducts.filter(Boolean).length) {
            newErrors.items = 'Duplicate products are not allowed.'
        }

        formData.items.forEach((item, index) => {
            const product = products.find(
                (entry) => entry._id === item.product
            )

            const quantity = Number(item.quantity)
            const unitPrice = Number(item.unitPrice)
            const taxRate = Number(item.taxRate)
            const discount = Number(item.discount)

            if (!item.product) {
                newErrors[`item-${index}-product`] =
                    'Select a product.'
            }

            if (!item.quantity.trim() ||
                !Number.isFinite(quantity) ||
                quantity <= 0) {
                newErrors[`item-${index}-quantity`] =
                    'Enter a valid quantity.'
            } else if (
                product &&
                wholeNumberUnits.includes(product.unit) &&
                !Number.isInteger(quantity)
            ) {
                newErrors[`item-${index}-quantity`] =
                    `${product.unit} requires a whole number.`
            } else if (quantity > 1000000000) {
                newErrors[`item-${index}-quantity`] =
                    'Quantity is too large.'
            }

            if (!item.unitPrice.trim() ||
                !Number.isFinite(unitPrice) ||
                unitPrice < 0) {
                newErrors[`item-${index}-unitPrice`] =
                    'Enter a valid unit price.'
            }

            if (!item.taxRate.trim() ||
                !Number.isFinite(taxRate) ||
                taxRate < 0 ||
                taxRate > 100) {
                newErrors[`item-${index}-taxRate`] =
                    'Tax must be between 0 and 100%.'
            }

            if (!item.discount.trim() ||
                !Number.isFinite(discount) ||
                discount < 0) {
                newErrors[`item-${index}-discount`] =
                    'Enter a valid discount.'
            } else if (
                discount > quantity * unitPrice
            ) {
                newErrors[`item-${index}-discount`] =
                    'Discount cannot exceed item subtotal.'
            }
        })

        if (formData.notes.length > 500) {
            newErrors.notes = 'Notes cannot exceed 500 characters.'
        }

        setErrors(newErrors)

        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (saving || loadingOptions) return
        if (!validate()) return

        const orderData = {
            vendor: formData.vendor,

            items: formData.items.map((item) => ({
                product: item.product,
                quantity: Number(item.quantity),
                unitPrice: Number(item.unitPrice),
                taxRate: Number(item.taxRate),
                discount: Number(item.discount),
            })),

            expectedDeliveryDate:
                formData.expectedDeliveryDate || null,

            notes: formData.notes.trim(),
        }

        const result = await onSubmit(orderData)

        if (result !== false) {
            setFormData({
                ...initialForm,
                items: initialForm.items.map((item) => ({ ...item })),
            })
            setErrors({})
        }
    }

    const inputClass = (error) =>
        `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors
        ${error
            ? 'border-red-500'
            : 'border-[var(--color-border)]'
        }
        bg-[var(--color-surface-secondary)]
        text-[var(--color-text-primary)]
        placeholder:text-[var(--color-text-muted)]
        focus:border-[var(--color-primary)]`

    const labelClass =
        'mb-1.5 block text-sm font-medium text-[var(--color-text-secondary)]'

    const renderFieldError = (error) =>
        error ? (
            <p className="mt-1 text-xs text-red-500">{error}</p>
        ) : null

    const sectionTitle = (Icon, title, description) => (
        <div className="mb-4 flex items-start gap-3 border-b border-[var(--color-border)] pb-3">
            <div className="rounded-lg bg-[var(--color-primary-soft)] p-2">
                <Icon size={18} className="text-[var(--color-primary)]" />
            </div>

            <div>
                <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {title}
                </h3>

                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {description}
                </p>
            </div>
        </div>
    )

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end bg-black/50"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !saving
                ) {
                    onClose()
                }
            }}
        >
            <div className="flex h-full w-full max-w-3xl flex-col bg-[var(--color-surface)] shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-2.5">
                            <ShoppingCart
                                size={21}
                                className="text-[var(--color-primary)]"
                            />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                                Create Purchase Order
                            </h2>

                            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                                Add vendor and products to create a new order.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                        aria-label="Close form"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">

                        {loadingError && (
                            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
                                <AlertCircle size={18} className="shrink-0" />
                                {loadingError}
                            </div>
                        )}

                        {/* Vendor */}
                        <section>
                            {sectionTitle(
                                Building2,
                                'Vendor Information',
                                'Choose the supplier for this purchase order.'
                            )}

                            <div>
                                <label
                                    className={labelClass}
                                    htmlFor="po-vendor"
                                >
                                    Select Vendor
                                    <span className="ml-1 text-red-500">*</span>
                                </label>

                                <select
                                    id="po-vendor"
                                    name="vendor"
                                    value={formData.vendor}
                                    onChange={handleFieldChange}
                                    disabled={loadingOptions || saving}
                                    className={inputClass(errors.vendor)}
                                >
                                    <option value="">
                                        Select an active vendor
                                    </option>

                                    {vendors.map((vendor) => (
                                        <option
                                            key={vendor._id}
                                            value={vendor._id}
                                        >
                                            {vendor.vendorName}
                                        </option>
                                    ))}
                                </select>

                                {renderFieldError(errors.vendor)}

                                {!loadingOptions &&
                                    vendors.length === 0 &&
                                    !loadingError && (
                                        <p className="mt-2 text-xs text-amber-500">
                                            No active vendors found. Add a vendor first.
                                        </p>
                                    )}
                            </div>
                        </section>

                        {/* Products */}
                        <section>
                            {sectionTitle(
                                Package,
                                'Purchase Order Items',
                                'Add products, quantities, prices, taxes and discounts.'
                            )}

                            <div className="space-y-4">

                                {formData.items.map((item, index) => {
                                    const selectedProduct = products.find(
                                        (product) =>
                                            product._id === item.product
                                    )

                                    const calculated = calculateItem(item)

                                    const isWholeNumber =
                                        selectedProduct &&
                                        wholeNumberUnits.includes(
                                            selectedProduct.unit
                                        )

                                    return (
                                        <div
                                            key={index}
                                            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4"
                                        >
                                            <div className="mb-4 flex items-center justify-between">
                                                <h4 className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                    Product {index + 1}
                                                </h4>

                                                {formData.items.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(index)}
                                                        disabled={saving}
                                                        className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-red-500 hover:bg-red-500/10"
                                                    >
                                                        <Trash2 size={14} />
                                                        Remove
                                                    </button>
                                                )}
                                            </div>

                                            {/* Product selection */}
                                            <div className="mb-4">
                                                <label
                                                    className={labelClass}
                                                    htmlFor={`po-product-${index}`}
                                                >
                                                    Product
                                                    <span className="ml-1 text-red-500">*</span>
                                                </label>

                                                <select
                                                    id={`po-product-${index}`}
                                                    value={item.product}
                                                    onChange={(event) =>
                                                        handleProductChange(
                                                            index,
                                                            event.target.value
                                                        )
                                                    }
                                                    disabled={loadingOptions || saving}
                                                    className={inputClass(
                                                        errors[`item-${index}-product`]
                                                    )}
                                                >
                                                    <option value="">
                                                        Select a product
                                                    </option>

                                                    {products.map((product) => (
                                                        <option
                                                            key={product._id}
                                                            value={product._id}
                                                            disabled={formData.items.some(
                                                                (otherItem, otherIndex) =>
                                                                    otherIndex !== index &&
                                                                    otherItem.product === product._id
                                                            )}
                                                        >
                                                            {product.name} ({product.sku})
                                                        </option>
                                                    ))}
                                                </select>

                                                {renderFieldError(
                                                    errors[`item-${index}-product`]
                                                )}
                                            </div>

                                            {selectedProduct && (
                                                <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs text-[var(--color-text-secondary)]">
                                                    <span>
                                                        SKU: <strong>{selectedProduct.sku}</strong>
                                                    </span>

                                                    <span>
                                                        Unit: <strong>{selectedProduct.unit}</strong>
                                                    </span>

                                                    <span>
                                                        Cost Price: <strong>{formatCurrency(Number(selectedProduct.costPrice) || 0)}</strong>
                                                    </span>
                                                </div>
                                            )}

                                            {/* Quantity and price */}
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                                <div>
                                                    <label
                                                        className={labelClass}
                                                        htmlFor={`po-quantity-${index}`}
                                                    >
                                                        Quantity
                                                    </label>

                                                    <input
                                                        id={`po-quantity-${index}`}
                                                        type="number"
                                                        min={isWholeNumber ? '1' : '0.000001'}
                                                        step={isWholeNumber ? '1' : '0.000001'}
                                                        value={item.quantity}
                                                        onChange={(event) =>
                                                            handleItemChange(
                                                                index,
                                                                'quantity',
                                                                event.target.value
                                                            )
                                                        }
                                                        disabled={saving}
                                                        className={inputClass(
                                                            errors[`item-${index}-quantity`]
                                                        )}
                                                    />

                                                    {renderFieldError(
                                                        errors[`item-${index}-quantity`]
                                                    )}
                                                </div>

                                                <div>
                                                    <label
                                                        className={labelClass}
                                                        htmlFor={`po-price-${index}`}
                                                    >
                                                        Unit Price (₹)
                                                    </label>

                                                    <input
                                                        id={`po-price-${index}`}
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={item.unitPrice}
                                                        onChange={(event) =>
                                                            handleItemChange(
                                                                index,
                                                                'unitPrice',
                                                                event.target.value
                                                            )
                                                        }
                                                        disabled={saving}
                                                        className={inputClass(
                                                            errors[`item-${index}-unitPrice`]
                                                        )}
                                                    />

                                                    {renderFieldError(
                                                        errors[`item-${index}-unitPrice`]
                                                    )}
                                                </div>

                                                <div>
                                                    <label
                                                        className={labelClass}
                                                        htmlFor={`po-tax-${index}`}
                                                    >
                                                        Tax (%)
                                                    </label>

                                                    <input
                                                        id={`po-tax-${index}`}
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        step="0.01"
                                                        value={item.taxRate}
                                                        onChange={(event) =>
                                                            handleItemChange(
                                                                index,
                                                                'taxRate',
                                                                event.target.value
                                                            )
                                                        }
                                                        disabled={saving}
                                                        className={inputClass(
                                                            errors[`item-${index}-taxRate`]
                                                        )}
                                                    />

                                                    {renderFieldError(
                                                        errors[`item-${index}-taxRate`]
                                                    )}
                                                </div>

                                                <div>
                                                    <label
                                                        className={labelClass}
                                                        htmlFor={`po-discount-${index}`}
                                                    >
                                                        Discount (₹)
                                                    </label>

                                                    <input
                                                        id={`po-discount-${index}`}
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={item.discount}
                                                        onChange={(event) =>
                                                            handleItemChange(
                                                                index,
                                                                'discount',
                                                                event.target.value
                                                            )
                                                        }
                                                        disabled={saving}
                                                        className={inputClass(
                                                            errors[`item-${index}-discount`]
                                                        )}
                                                    />

                                                    {renderFieldError(
                                                        errors[`item-${index}-discount`]
                                                    )}
                                                </div>
                                            </div>

                                            {/* Item total */}
                                            <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
                                                <span className="text-sm text-[var(--color-text-secondary)]">
                                                    Item Total
                                                </span>

                                                <span className="text-base font-semibold text-[var(--color-text-primary)]">
                                                    {formatCurrency(calculated.total)}
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })}

                                {renderFieldError(errors.items)}

                                <button
                                    type="button"
                                    onClick={addItem}
                                    disabled={saving || loadingOptions || products.length === 0}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--color-primary)] px-4 py-3 text-sm font-medium text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Plus size={17} />
                                    Add Another Product
                                </button>
                            </div>
                        </section>

                        {/* Order details */}
                        <section>
                            {sectionTitle(
                                CalendarDays,
                                'Order Details',
                                'Set the expected delivery date and additional information.'
                            )}

                            <div className="space-y-4">
                                <div>
                                    <label
                                        className={labelClass}
                                        htmlFor="po-delivery-date"
                                    >
                                        Expected Delivery Date
                                    </label>

                                    <input
                                        id="po-delivery-date"
                                        type="date"
                                        name="expectedDeliveryDate"
                                        value={formData.expectedDeliveryDate}
                                        onChange={handleFieldChange}
                                        disabled={saving}
                                        className={inputClass(false)}
                                    />
                                </div>

                                <div>
                                    <label
                                        className={labelClass}
                                        htmlFor="po-notes"
                                    >
                                        Additional Notes
                                    </label>

                                    <textarea
                                        id="po-notes"
                                        name="notes"
                                        rows={4}
                                        maxLength={500}
                                        value={formData.notes}
                                        onChange={handleFieldChange}
                                        disabled={saving}
                                        placeholder="Enter delivery instructions or additional information..."
                                        className={inputClass(errors.notes)}
                                    />

                                    {renderFieldError(errors.notes)}

                                    <p className="mt-1 text-right text-xs text-[var(--color-text-muted)]">
                                        {formData.notes.length}/500
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Order summary */}
                        <section>
                            {sectionTitle(
                                Calculator,
                                'Purchase Order Summary',
                                'Automatically calculated from the selected products.'
                            )}

                            <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">

                                <div className="flex justify-between text-sm">
                                    <span className="text-[var(--color-text-secondary)]">
                                        Subtotal
                                    </span>

                                    <span className="font-medium text-[var(--color-text-primary)]">
                                        {formatCurrency(totals.subtotal)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-[var(--color-text-secondary)]">
                                        Tax Amount
                                    </span>

                                    <span className="font-medium text-[var(--color-text-primary)]">
                                        {formatCurrency(totals.tax)}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-[var(--color-text-secondary)]">
                                        Discount
                                    </span>

                                    <span className="font-medium text-red-500">
                                        - {formatCurrency(totals.discount)}
                                    </span>
                                </div>

                                <div className="border-t border-[var(--color-border)] pt-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                                            Grand Total
                                        </span>

                                        <span className="text-xl font-bold text-[var(--color-primary)]">
                                            {formatCurrency(totals.grandTotal)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--color-border)] px-6 py-4">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                saving ||
                                loadingOptions ||
                                Boolean(loadingError) ||
                                vendors.length === 0 ||
                                products.length === 0
                            }
                            className="flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <Loader2 size={17} className="animate-spin" />
                            ) : (
                                <Save size={17} />
                            )}

                            {saving ? 'Creating...' : 'Create Purchase Order'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default PurchaseOrderForm

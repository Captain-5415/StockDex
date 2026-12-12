
import { useCallback, useEffect, useState } from 'react'
import {
    Plus,
    Search,
    RefreshCw,
    Eye,
    Pencil,
    Trash2,
    Package,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    Filter,
    X,
} from 'lucide-react'

import productService from '../../services/productService'
import inventoryService from '../../services/inventoryService'
import categoryService from '../../services/categoryService'
import { useAuth } from '../../context/useAuth'

import ProductForm from '../../components/products/ProductForm'
import ProductDetails from '../../components/products/ProductDetails'
import DeleteProductModal from '../../components/products/DeleteProductModal'

const PAGE_SIZE = 10

const formatCurrency = (value) =>
    `₹${Number(value ?? 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`

function Products() {
    const { user } = useAuth()

    const userRole = user?.role || 'staff'
    const canManageProducts = ['admin', 'manager'].includes(userRole)
    const canDeleteProducts = userRole === 'admin'

    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Search and filters
    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [page, setPage] = useState(1)

    // Pagination
    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(1)

    // Product dialogs
    const [formOpen, setFormOpen] = useState(false)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [deleteOpen, setDeleteOpen] = useState(false)

    const [selectedProduct, setSelectedProduct] = useState(null)

    // Load categories
    useEffect(() => {
        let cancelled = false

        const loadCategories = async () => {
            try {
                const response = await categoryService.getCategories({
                    status: 'active',
                    limit: 100,
                })

                if (!cancelled) {
                    setCategories(response.data || [])
                }
            } catch {
                if (!cancelled) {
                    setCategories([])
                }
            }
        }

        loadCategories()

        return () => {
            cancelled = true
        }
    }, [])

    // Load products and their inventory
    const loadProducts = useCallback(async () => {
        try {
            const params = {
                page,
                limit: PAGE_SIZE,
            }

            if (search) params.search = search
            if (categoryFilter) params.category = categoryFilter
            if (statusFilter) params.status = statusFilter

            const response = await productService.getProducts(params)
            const productList = response.data || []

            // Inventory is maintained separately from products.
            const inventoryResults = await Promise.allSettled(
                productList.map((product) =>
                    inventoryService.getInventoryByProduct(product._id)
                )
            )

            const inventoryMap = {}

            inventoryResults.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    const inventory = result.value.data

                    inventoryMap[productList[index]._id] = {
                        quantity: inventory?.quantity ?? 0,
                        reorderLevel:
                            inventory?.reorderLevel ??
                            productList[index].reorderLevel ??
                            10,
                    }
                } else {
                    // A product without an inventory record has zero stock.
                    inventoryMap[productList[index]._id] = {
                        quantity: 0,
                        reorderLevel: productList[index].reorderLevel ?? 10,
                    }
                }
            })

            const enrichedProducts = productList.map((product) => ({
                ...product,
                inventory: inventoryMap[product._id],
            }))

            setProducts(enrichedProducts)
            setTotal(response.total || 0)
            setTotalPages(response.totalPages || 1)
            setError('')

            return {
                ...response,
                data: enrichedProducts,
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load products. Please try again.'
            )

            return null
        } finally {
            setLoading(false)
        }
    }, [page, search, categoryFilter, statusFilter])

    useEffect(() => {
        let cancelled = false

        const fetchProducts = async () => {
            const result = await loadProducts()

            if (cancelled) return

            if (result?.data?.length === 0 && page > 1) {
                setPage((current) => current - 1)
            }
        }

        fetchProducts()

        return () => {
            cancelled = true
        }
    }, [loadProducts, page])

    // Search submission
    const handleSearch = (event) => {
        event.preventDefault()

        setLoading(true)
        setPage(1)
        setSearch(searchInput.trim())
    }

    // Clear filters
    const handleClearFilters = () => {
        setSearchInput('')
        setSearch('')
        setCategoryFilter('')
        setStatusFilter('')
        setPage(1)
        setLoading(true)
    }

    // Open add form
    const handleAddProduct = () => {
        if (!canManageProducts) {
            setError('You do not have permission to add products.')
            return
        }

        setSelectedProduct(null)
        setError('')
        setFormOpen(true)
    }

    // Open edit form
    const handleEditProduct = (product) => {
        if (!canManageProducts) {
            setError('You do not have permission to edit products.')
            return
        }

        setSelectedProduct(product)
        setDetailsOpen(false)
        setFormOpen(true)
    }

    // View product details
    const handleViewProduct = async (product) => {
        setSelectedProduct(product)
        setDetailsOpen(true)

        try {
            const response = await productService.getProductById(
                product._id
            )

            if (response.data) {
                setSelectedProduct({
                    ...response.data,
                    inventory: product.inventory,
                })
            }
        } catch {
            // Keep the product data already available in the listing.
        }
    }

    // Create or update product
    const handleSaveProduct = async (productData) => {
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            if (selectedProduct) {
                await productService.updateProduct(
                    selectedProduct._id,
                    productData
                )

                setSuccess('Product updated successfully.')
            } else {
                await productService.createProduct(productData)

                setSuccess('Product created successfully.')
            }

            setFormOpen(false)
            setSelectedProduct(null)
            setLoading(true)

            await loadProducts()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save product. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    // Open delete confirmation
    const handleDeleteClick = (product) => {
        if (!canDeleteProducts) {
            setError('You do not have permission to delete products.')
            return
        }

        setSelectedProduct(product)
        setDeleteOpen(true)
    }

    // Delete product
    const handleDeleteProduct = async (product) => {
        setDeleting(true)
        setSuccess('')

        try {
            const response = await productService.deleteProduct(
                product._id
            )

            setSuccess(
                response.message || 'Product operation completed.'
            )

            setDeleteOpen(false)
            setSelectedProduct(null)
            setLoading(true)

            const refreshed = await loadProducts()

            if (refreshed?.data?.length === 0 && page > 1) {
                setPage((current) => current - 1)
            }
        } finally {
            setDeleting(false)
        }
    }

    const handleRefresh = () => {
        setLoading(true)
        setSuccess('')
        loadProducts()
    }

    const getStockStatus = (product) => {
        const quantity = product.inventory?.quantity ?? 0
        const reorderLevel = product.inventory?.reorderLevel ?? 10

        if (quantity === 0) {
            return {
                label: 'Out of Stock',
                className: 'bg-red-500/10 text-red-600',
            }
        }

        if (quantity <= reorderLevel) {
            return {
                label: 'Low Stock',
                className: 'bg-amber-500/10 text-amber-600',
            }
        }

        return {
            label: 'In Stock',
            className: 'bg-green-500/10 text-green-600',
        }
    }

    const hasFilters = Boolean(
        search || categoryFilter || statusFilter
    )

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
                        Products
                    </h2>

                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                        Manage your products, pricing and stock information.
                    </p>
                </div>

                {canManageProducts && (
                    <button
                        type="button"
                        onClick={handleAddProduct}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                    >
                        <Plus size={19} />
                        Add Product
                    </button>
                )}
            </div>

            {/* Success message */}
            {success && (
                <div
                    role="status"
                    className="flex items-center justify-between gap-3 rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-700"
                >
                    <span>{success}</span>

                    <button
                        type="button"
                        onClick={() => setSuccess('')}
                        aria-label="Dismiss message"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Error message */}
            {error && (
                <div
                    role="alert"
                    className="flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600"
                >
                    <div className="flex items-center gap-2">
                        <AlertCircle size={18} />
                        {error}
                    </div>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Dismiss error"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Total Products
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {total}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
                            <Package size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Products on This Page
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {products.length}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-green-500/10 p-3 text-green-600">
                            <Package size={23} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and filters */}
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <form
                    onSubmit={handleSearch}
                    className="flex flex-col gap-3 lg:flex-row"
                >
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                        />

                        <input
                            type="search"
                            value={searchInput}
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                            placeholder="Search name, SKU, brand or barcode..."
                            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] py-2.5 pl-10 pr-4 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                        />
                    </div>

                    <button
                        type="submit"
                        className="rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        title="Refresh products"
                        aria-label="Refresh products"
                        className="inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                    >
                        <RefreshCw
                            size={18}
                            className={loading ? 'animate-spin' : ''}
                        />
                    </button>
                </form>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
                        <Filter size={17} />
                        Filters:
                    </div>

                    <select
                        value={categoryFilter}
                        onChange={(event) => {
                            setLoading(true)
                            setPage(1)
                            setCategoryFilter(event.target.value)
                        }}
                        className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                    >
                        <option value="">All Categories</option>

                        {categories.map((category) => (
                            <option
                                key={category._id}
                                value={category._id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(event) => {
                            setLoading(true)
                            setPage(1)
                            setStatusFilter(event.target.value)
                        }}
                        className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                    >
                        <option value="">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={handleClearFilters}
                            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-primary)] hover:underline"
                        >
                            <X size={15} />
                            Clear filters
                        </button>
                    )}
                </div>
            </div>

            {/* Products table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">

                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
                    <h3 className="font-semibold text-[var(--color-text-primary)]">
                        Product List
                    </h3>

                    <span className="text-xs text-[var(--color-text-muted)]">
                        {total} products
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                        <RefreshCw
                            size={28}
                            className="animate-spin text-[var(--color-primary)]"
                        />

                        <p className="text-sm text-[var(--color-text-muted)]">
                            Loading products...
                        </p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
                        <Package
                            size={42}
                            className="text-[var(--color-text-muted)]"
                        />

                        <h3 className="font-semibold text-[var(--color-text-primary)]">
                            No products found
                        </h3>

                        <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
                            {hasFilters
                                ? 'Try changing your search or filters.'
                                : 'Start by adding your first product.'}
                        </p>

                        {!hasFilters && (
                            <button
                                type="button"
                                onClick={handleAddProduct}
                                className="mt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline"
                            >
                                Add your first product
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left">
                            <thead className="bg-[var(--color-surface-secondary)]">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                                    <th className="px-5 py-4">Product</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Cost Price</th>
                                    <th className="px-5 py-4">Selling Price</th>
                                    <th className="px-5 py-4">Stock</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--color-border)]">
                                {products.map((product) => {
                                    const stockStatus =
                                        getStockStatus(product)

                                    return (
                                        <tr
                                            key={product._id}
                                            className="transition hover:bg-[var(--color-surface-hover)]"
                                        >
                                            {/* Product */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--color-surface-secondary)]">
                                                        {product.imageUrl ? (
                                                            <img
                                                                src={product.imageUrl}
                                                                alt={product.name}
                                                                className="h-full w-full object-cover"
                                                                onError={(event) => {
                                                                    event.currentTarget.style.display = 'none'
                                                                }}
                                                            />
                                                        ) : (
                                                            <Package
                                                                size={21}
                                                                className="text-[var(--color-text-muted)]"
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="max-w-52 truncate text-sm font-semibold text-[var(--color-text-primary)]">
                                                            {product.name}
                                                        </p>

                                                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                            {product.sku}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Category */}
                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {product.category?.name || '—'}
                                            </td>

                                            {/* Cost price */}
                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {formatCurrency(product.costPrice)}
                                            </td>

                                            {/* Selling price */}
                                            <td className="px-5 py-4 text-sm font-semibold text-[var(--color-text-primary)]">
                                                {formatCurrency(product.sellingPrice)}
                                            </td>

                                            {/* Stock */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-1">
                                                    <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                        {product.inventory?.quantity ?? 0} {product.unit || 'piece'}
                                                    </p>

                                                    <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${stockStatus.className}`}>
                                                        {stockStatus.label}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${product.status === 'active'
                                                        ? 'bg-green-500/10 text-green-600'
                                                        : 'bg-gray-500/10 text-gray-500'
                                                        }`}
                                                >
                                                    {product.status === 'active'
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        title="View details"
                                                        aria-label={`View ${product.name}`}
                                                        onClick={() =>
                                                            handleViewProduct(product)
                                                        }
                                                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    {canManageProducts && (
                                                        <button
                                                            type="button"
                                                            title="Edit product"
                                                            aria-label={`Edit ${product.name}`}
                                                            onClick={() =>
                                                                handleEditProduct(product)
                                                            }
                                                            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-amber-500/10 hover:text-amber-600"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>
                                                    )}
                                                    {canDeleteProducts && (
                                                        <button
                                                            type="button"
                                                            title="Delete product"
                                                            aria-label={`Delete ${product.name}`}
                                                            onClick={() =>
                                                                handleDeleteClick(product)
                                                            }
                                                            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-red-500/10 hover:text-red-600"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && products.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-[var(--color-text-muted)]">
                            Showing {(page - 1) * PAGE_SIZE + 1} to{' '}
                            {Math.min(page * PAGE_SIZE, total)} of {total} products
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => {
                                    setLoading(true)
                                    setPage((current) => current - 1)
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={17} />
                                Previous
                            </button>

                            <span className="px-2 text-sm text-[var(--color-text-secondary)]">
                                {page} / {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={page >= totalPages}
                                onClick={() => {
                                    setLoading(true)
                                    setPage((current) => current + 1)
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={17} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Add / Edit product */}
            {formOpen && (
                <ProductForm
                    open={formOpen}
                    product={selectedProduct}
                    onClose={() => {
                        if (saving) return

                        setFormOpen(false)
                        setSelectedProduct(null)
                    }}
                    onSubmit={handleSaveProduct}
                    saving={saving}
                />
            )}

            {/* Product details */}
            <ProductDetails
                open={detailsOpen}
                product={selectedProduct}
                onClose={() => {
                    setDetailsOpen(false)
                    setSelectedProduct(null)
                }}
                onEdit={handleEditProduct}
            />

            {/* Delete confirmation */}
            <DeleteProductModal
                open={deleteOpen}
                product={selectedProduct}
                onClose={() => {
                    if (deleting) return

                    setDeleteOpen(false)
                    setSelectedProduct(null)
                }}
                onConfirm={handleDeleteProduct}
                deleting={deleting}
            />
        </div>
    )
}

export default Products

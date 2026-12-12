
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
    Search,
    RefreshCw,
    Package,
    Boxes,
    AlertTriangle,
    CircleAlert,
    ChevronLeft,
    ChevronRight,
    Eye,
    SlidersHorizontal,
    X,
    AlertCircle,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'
import inventoryService from '../../services/inventoryService'
import dashboardService from '../../services/dashboardService'
import productService from '../../services/productService'
import stockMovementService from '../../services/stockMovementService'

import InventoryDetails from '../../components/inventory/InventoryDetails'
import InventoryAdjustmentModal from '../../components/inventory/InventoryAdjustmentModal'
import ReorderLevelModal from '../../components/inventory/ReorderLevelModal'

const PAGE_SIZE = 10

const formatNumber = (value) =>
    new Intl.NumberFormat('en-IN').format(Number(value) || 0)



const getStockStatus = (quantity, reorderLevel) => {
    if (quantity <= 0) {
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

function Inventory() {
    const { user } = useAuth()
    const userRole = user?.role || 'staff'
    const canManageInventory = ['admin', 'manager'].includes(userRole)

    const [inventory, setInventory] = useState([])
    const [dashboardStats, setDashboardStats] = useState({})
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState('')
    const [successMessage, setSuccessMessage] = useState('')

    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalRecords, setTotalRecords] = useState(0)

    const [selectedInventory, setSelectedInventory] = useState(null)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [adjustmentOpen, setAdjustmentOpen] = useState(false)
    const [reorderLevelOpen, setReorderLevelOpen] = useState(false)
    const [saving, setSaving] = useState(false)

    const fetchInventory = useCallback(async (showRefresh = false) => {
        try {
            if (showRefresh) {
                setRefreshing(true)
            } else {
                setLoading(true)
            }

            setError('')

            const response = await inventoryService.getInventory({
                page,
                limit: PAGE_SIZE,
                search: search.trim(),
            })

            setInventory(response?.data || [])
            setTotalPages(response?.totalPages || 1)
            setTotalRecords(response?.total || response?.count || 0)
        } catch (err) {
            setError(
                err.response?.data?.message || 'Failed to load inventory. Please try again.'
            )
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [page, search])

    const fetchDashboardStats = useCallback(async () => {
        try {
            const response = await dashboardService.getStats()
            const payload = response?.data || response

            setDashboardStats({
                ...payload?.inventory,
                totalProducts: payload?.summary?.totalProducts ?? 0,
            })
        } catch {
            setDashboardStats({})
        }
    }, [])

    useEffect(() => {
        Promise.resolve().then(() => fetchInventory())
    }, [fetchInventory])

    useEffect(() => {
        Promise.resolve().then(() => fetchDashboardStats())
    }, [fetchDashboardStats])

    const filteredInventory = useMemo(() => {
        if (statusFilter === 'all') return inventory

        return inventory.filter((item) => {
            const quantity = Number(item.quantity) || 0
            const reorderLevel = Number(item.reorderLevel) || 0

            if (statusFilter === 'out-of-stock') return quantity <= 0
            if (statusFilter === 'low-stock') {
                return quantity > 0 && quantity <= reorderLevel
            }

            return quantity > reorderLevel
        })
    }, [inventory, statusFilter])

    const handleSearchChange = (value) => {
        setSearch(value)
        setPage(1)
    }

    const handleRefresh = async () => {
        await Promise.all([fetchInventory(true), fetchDashboardStats()])
    }

    const openDetails = async (item) => {
        setSelectedInventory(item)
        setDetailsOpen(true)

        const productId =
            typeof item.product === 'object'
                ? item.product?._id
                : item.product

        if (!productId) return

        try {
            const response = await productService.getProductById(productId)

            if (response.data) {
                setSelectedInventory((current) => {
                    if (current?._id !== item._id) return current

                    return {
                        ...current,
                        product: response.data,
                    }
                })
            }
        } catch {
            // Keep the product information already available.
        }
    }

    const openAdjustment = (item) => {
        if (!canManageInventory) return

        setSelectedInventory(item)
        setDetailsOpen(false)
        setAdjustmentOpen(true)
    }

    const openReorderLevel = (item) => {
        if (!canManageInventory) return

        setSelectedInventory(item)
        setDetailsOpen(false)
        setReorderLevelOpen(true)
    }

    const handleAdjustmentSubmit = async (payload) => {
        try {
            setSaving(true)
            setError('')
            setSuccessMessage('')

            await stockMovementService.adjustStock(payload)

            setAdjustmentOpen(false)
            setSelectedInventory(null)
            setSuccessMessage('Inventory quantity adjusted successfully.')

            await Promise.all([fetchInventory(true), fetchDashboardStats()])
        } catch (err) {
            setError(
                err.response?.data?.message || 'Failed to adjust stock. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    const handleReorderLevelSubmit = async ({ productId, reorderLevel }) => {
        try {
            setSaving(true)
            setError('')
            setSuccessMessage('')

            await productService.updateProduct(productId, {
                reorderLevel,
            })

            setReorderLevelOpen(false)
            setSelectedInventory(null)
            setSuccessMessage('Reorder level updated successfully.')

            await Promise.all([fetchInventory(true), fetchDashboardStats()])
        } catch (err) {
            setError(
                err.response?.data?.message || 'Failed to update reorder level. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    const summaryCards = [
        {
            label: 'Total Products',
            value: dashboardStats.totalProducts,
            icon: Package,
            iconClass: 'bg-blue-50 text-blue-600',
        },
        {
            label: 'Total Stock Quantity',
            value: dashboardStats.totalQuantity,
            icon: Boxes,
            iconClass: 'bg-violet-50 text-violet-600',
        },
        {
            label: 'Low Stock Products',
            value: dashboardStats.lowStockCount,
            icon: AlertTriangle,
            iconClass: 'bg-amber-50 text-amber-600',
        },
        {
            label: 'Out of Stock',
            value: dashboardStats.outOfStockCount,
            icon: CircleAlert,
            iconClass: 'bg-red-50 text-red-600',
        },
    ]

    return (
        <div className="space-y-6">
            {/* Page heading */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
                        Inventory Management
                    </h1>
                    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                        Monitor stock levels and manage your inventory.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)] disabled:opacity-60"
                >
                    <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {summaryCards.map((card) => {
                    const Icon = card.icon

                    return (
                        <div
                            key={card.label}
                            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-[var(--color-text-secondary)]">
                                        {card.label}
                                    </p>
                                    <p className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                        {formatNumber(card.value)}
                                    </p>
                                </div>

                                <div className={`rounded-xl p-3 ${card.iconClass}`}>
                                    <Icon size={22} />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Success message */}
            {successMessage && (
                <div
                    role="status"
                    className="flex items-center justify-between gap-3 rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-700"
                >
                    <span>{successMessage}</span>

                    <button
                        type="button"
                        onClick={() => setSuccessMessage('')}
                        aria-label="Dismiss message"
                        className="rounded-md p-1 transition hover:bg-green-500/10"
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
                        className="rounded-md p-1 transition hover:bg-red-500/10"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Inventory table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <div className="flex flex-col gap-4 border-b border-[var(--color-border)] p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                            Inventory Items
                        </h2>
                        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                            {formatNumber(totalRecords)} inventory records
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(event) => handleSearchChange(event.target.value)}
                                placeholder="Search product or SKU..."
                                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-blue-500 sm:w-64"
                            />
                        </div>

                        <div className="relative">
                            <SlidersHorizontal
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]"
                            />
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                className="w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-9 pr-8 text-sm text-[var(--color-text-primary)] outline-none focus:border-blue-500 sm:w-48"
                            >
                                <option value="all">All Stock Status</option>
                                <option value="in-stock">In Stock</option>
                                <option value="low-stock">Low Stock</option>
                                <option value="out-of-stock">Out of Stock</option>
                            </select>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <RefreshCw size={22} className="animate-spin text-blue-600" />
                        <span className="ml-3 text-sm text-[var(--color-text-secondary)]">
                            Loading inventory...
                        </span>
                    </div>
                ) : filteredInventory.length === 0 ? (
                    <div className="py-16 text-center">
                        <Package
                            size={38}
                            className="mx-auto text-[var(--color-text-secondary)]"
                        />
                        <h3 className="mt-3 font-semibold text-[var(--color-text-primary)]">
                            No inventory records found
                        </h3>
                        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                            Try changing your search or stock status filter.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-[var(--color-surface-secondary)]">
                                    <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                                        <th className="px-5 py-4">Product</th>
                                        <th className="px-5 py-4">SKU</th>
                                        <th className="px-5 py-4">Available Quantity</th>
                                        <th className="px-5 py-4">Reorder Level</th>
                                        <th className="px-5 py-4">Stock Status</th>
                                        <th className="px-5 py-4 text-right">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[var(--color-border)]">
                                    {filteredInventory.map((item) => {
                                        const product =
                                            typeof item.product === 'object' && item.product
                                                ? item.product
                                                : {}

                                        const quantity = Number(item.quantity) || 0
                                        const reorderLevel = Number(item.reorderLevel) || 0
                                        const status = getStockStatus(quantity, reorderLevel)

                                        return (
                                            <tr
                                                key={item._id}
                                                className="hover:bg-[var(--color-surface-secondary)]"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-[var(--color-text-primary)]">
                                                        {product.name || 'Unknown Product'}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                                        {product.brand || '—'}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                    {product.sku || '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="font-semibold text-[var(--color-text-primary)]">
                                                        {formatNumber(quantity)}
                                                    </span>
                                                    <span className="ml-1 text-xs text-[var(--color-text-secondary)]">
                                                        {product.unit || 'units'}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-[var(--color-text-primary)]">
                                                    {formatNumber(reorderLevel)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                                                    >
                                                        {status.label}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => openDetails(item)}
                                                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)]"
                                                    >
                                                        <Eye size={15} />
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                Page {page} of {totalPages}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={page <= 1}
                                    onClick={() => setPage((current) => current - 1)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={16} />
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage((current) => current + 1)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Inventory details */}
            <InventoryDetails
                open={detailsOpen}
                inventory={selectedInventory}
                userRole={userRole}
                onClose={() => setDetailsOpen(false)}
                onAdjust={openAdjustment}
                onEditReorderLevel={openReorderLevel}
            />

            {/* Stock adjustment */}
            {adjustmentOpen && (
                <InventoryAdjustmentModal
                    open={adjustmentOpen}
                    inventory={selectedInventory}
                    onClose={() => {
                        setAdjustmentOpen(false)
                        setSelectedInventory(null)
                    }}
                    onSubmit={handleAdjustmentSubmit}
                    saving={saving}
                />
            )}

            {/* Reorder level editing */}
            {reorderLevelOpen && (
                <ReorderLevelModal
                    key={selectedInventory?._id || 'reorder-level'}
                    open={reorderLevelOpen}
                    inventory={selectedInventory}
                    onClose={() => {
                        setReorderLevelOpen(false)
                        setSelectedInventory(null)
                    }}
                    onSubmit={handleReorderLevelSubmit}
                    saving={saving}
                />
            )}
        </div>
    )
}

export default Inventory

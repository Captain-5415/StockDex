
import { useCallback, useEffect, useState } from 'react'
import {
    Plus,
    Search,
    RefreshCw,
    ShoppingCart,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    X,
    Eye,
    Package,
    Clock,
    CheckCircle2,
    Truck,
    Filter,
    Loader2,
} from 'lucide-react'

import procurementService from '../../services/procurementService'
import vendorService from '../../services/vendorService'
import PurchaseOrderForm from '../../components/procurement/PurchaseOrderForm'
import PurchaseOrderDetails from '../../components/procurement/PurchaseOrderDetails'
import ReceiveStockModal from '../../components/procurement/ReceiveStockModal'
import { useAuth } from '../../context/useAuth'

const PAGE_SIZE = 10

const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'draft', label: 'Draft' },
    { value: 'ordered', label: 'Ordered' },
    { value: 'partially_received', label: 'Partially Received' },
    { value: 'received', label: 'Received' },
    { value: 'cancelled', label: 'Cancelled' },
]

const statusStyles = {
    draft: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    ordered: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    partially_received: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    received: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
}

const formatDate = (value) => {
    if (!value) return '—'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(value) || 0)

const formatStatus = (status) =>
    statusOptions.find((option) => option.value === status)?.label || status

function Procurement() {
    const { user } = useAuth()

    const userRole = user?.role || 'staff'
    const canManage = ['admin', 'manager'].includes(userRole)

    const [purchaseOrders, setPurchaseOrders] = useState([])
    const [vendors, setVendors] = useState([])

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Search and filters
    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [vendorFilter, setVendorFilter] = useState('')
    const [page, setPage] = useState(1)

    // Pagination
    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(1)

    // Dialogs
    const [formOpen, setFormOpen] = useState(false)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [receiveOpen, setReceiveOpen] = useState(false)
    const [selectedOrder, setSelectedOrder] = useState(null)

    const [detailsLoading, setDetailsLoading] = useState(false)

    // Load purchase orders
    const loadPurchaseOrders = useCallback(async () => {
        try {
            setLoading(true)

            const params = {
                page,
                limit: PAGE_SIZE,
            }

            if (search) params.search = search
            if (statusFilter) params.status = statusFilter
            if (vendorFilter) params.vendor = vendorFilter

            const response = await procurementService.getPurchaseOrders(params)

            const orderList = response.data || []

            setPurchaseOrders(orderList)
            setTotal(response.total || 0)
            setTotalPages(response.totalPages || 1)
            setError('')

            return response
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load purchase orders.'
            )
        } finally {
            setLoading(false)
        }
    }, [page, search, statusFilter, vendorFilter])

    // Load vendors for filter
    const loadVendors = useCallback(async () => {
        try {
            const response = await vendorService.getVendors({
                status: 'active',
                page: 1,
                limit: 100,
            })

            setVendors(response.data || [])
        } catch {
            setVendors([])
        }
    }, [])

    useEffect(() => {
        const loadInitialVendors = async () => {
            await loadVendors()
        }

        loadInitialVendors()
    }, [loadVendors])

    useEffect(() => {
        const loadOrders = async () => {
            await loadPurchaseOrders()
        }

        loadOrders()
    }, [loadPurchaseOrders])

    // Search
    const handleSearch = (event) => {
        event.preventDefault()
        setPage(1)
        setSearch(searchInput.trim())
    }


    // View purchase order details
    const handleViewDetails = async (order) => {
        try {
            setDetailsLoading(true)
            setError('')
            setSelectedOrder(null)

            const response = await procurementService.getPurchaseOrderById(
                order._id
            )

            setSelectedOrder(response.data)
            setDetailsOpen(true)

            return true
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load purchase order details.'
            )

            return false
        } finally {
            setDetailsLoading(false)
        }
    }


    // Create purchase order
    const handleCreateOrder = async (orderData) => {
        try {
            setSaving(true)
            setError('')

            const response = await procurementService.createPurchaseOrder(
                orderData
            )

            setFormOpen(false)
            setSuccess(
                response.message || 'Purchase order created successfully.'
            )

            setPage(1)
            setSearch('')
            setSearchInput('')
            setStatusFilter('')
            setVendorFilter('')

            await loadPurchaseOrders()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to create purchase order.'
            )
            return false
        } finally {
            setSaving(false)
        }
    }

    // Update purchase order status
    const handleStatusUpdate = async (order, nextStatus) => {
        const actionLabel =
            nextStatus === 'ordered' ? 'mark this order as ordered' : 'cancel this order'

        const confirmed = window.confirm(
            `Are you sure you want to ${actionLabel}?`
        )

        if (!confirmed) return

        try {
            setSaving(true)
            setError('')

            const response = await procurementService.updatePurchaseOrderStatus(
                order._id,
                nextStatus
            )

            setSuccess(
                response.message || 'Purchase order status updated successfully.'
            )

            await loadPurchaseOrders()

            if (selectedOrder?._id === order._id) {
                const updated = await procurementService.getPurchaseOrderById(
                    order._id
                )
                setSelectedOrder(updated.data)
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to update purchase order status.'
            )
        } finally {
            setSaving(false)
        }
    }

    // Receive stock
    const handleReceiveStock = async (items) => {
        if (!selectedOrder?._id) return

        try {
            setSaving(true)
            setError('')

            const response = await procurementService.receivePurchaseOrder(
                selectedOrder._id,
                items
            )

            setReceiveOpen(false)
            setSuccess(
                response.message || 'Stock received and inventory updated successfully.'
            )

            await loadPurchaseOrders()

            const updated = await procurementService.getPurchaseOrderById(
                selectedOrder._id
            )

            setSelectedOrder(updated.data)
            setDetailsOpen(true)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to receive stock.'
            )
        } finally {
            setSaving(false)
        }
    }

    const handleRefresh = () => {
        loadPurchaseOrders()
        loadVendors()
    }

    const pageDrafts = purchaseOrders.filter(
        (order) => order.status === 'draft'
    ).length

    const pageInProgress = purchaseOrders.filter(
        (order) =>
            ['ordered', 'partially_received'].includes(order.status)
    ).length

    const pageReceived = purchaseOrders.filter(
        (order) => order.status === 'received'
    ).length

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <ShoppingCart
                            size={24}
                            className="text-[var(--color-primary)]"
                        />
                        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
                            Procurement
                        </h1>
                    </div>

                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                        Manage purchase orders and receive stock from vendors.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? 'animate-spin' : ''}
                        />
                        Refresh
                    </button>

                    {canManage && (
                        <button
                            type="button"
                            onClick={() => setFormOpen(true)}
                            className="flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                        >
                            <Plus size={18} />
                            Create Purchase Order
                        </button>
                    )}
                </div>
            </div>

            {/* Success message */}
            {success && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 size={18} />
                        <span>{success}</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSuccess('')}
                        aria-label="Dismiss success message"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Error message */}
            {error && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    <div className="flex items-center gap-2">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Dismiss error message"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Summary cards - counts on current page */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-[var(--color-text-muted)]">
                            Total Purchase Orders
                        </p>
                        <ShoppingCart size={20} className="text-[var(--color-primary)]" />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-[var(--color-text-primary)]">
                        {total}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        Across all pages matching filters
                    </p>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-[var(--color-text-muted)]">
                            Draft Orders
                        </p>
                        <Clock size={20} className="text-slate-400" />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-[var(--color-text-primary)]">
                        {pageDrafts}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        On this page
                    </p>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-[var(--color-text-muted)]">
                            In Progress
                        </p>
                        <Truck size={20} className="text-amber-400" />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-[var(--color-text-primary)]">
                        {pageInProgress}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        On this page
                    </p>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-[var(--color-text-muted)]">
                            Received Orders
                        </p>
                        <CheckCircle2 size={20} className="text-emerald-400" />
                    </div>
                    <p className="mt-3 text-2xl font-bold text-[var(--color-text-primary)]">
                        {pageReceived}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        On this page
                    </p>
                </div>
            </div>

            {/* Search and filters */}
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <form
                    onSubmit={handleSearch}
                    className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4"
                >
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                        />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(event) => setSearchInput(event.target.value)}
                            placeholder="Search PO number..."
                            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] py-2.5 pl-10 pr-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)]"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) => {
                            setStatusFilter(event.target.value)
                            setPage(1)
                        }}
                        className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                    >
                        {statusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={vendorFilter}
                        onChange={(event) => {
                            setVendorFilter(event.target.value)
                            setPage(1)
                        }}
                        className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                    >
                        <option value="">All Vendors</option>
                        {vendors.map((vendor) => (
                            <option key={vendor._id} value={vendor._id}>
                                {vendor.vendorName}
                            </option>
                        ))}
                    </select>

                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--color-primary-hover)]"
                        >
                            <Search size={16} />
                            Search
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setSearchInput('')
                                setSearch('')
                                setStatusFilter('')
                                setVendorFilter('')
                                setPage(1)
                            }}
                            className="rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                            title="Clear filters"
                        >
                            <Filter size={17} />
                        </button>
                    </div>
                </form>
            </div>

            {/* Purchase orders table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <div className="flex flex-col gap-2 border-b border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold text-[var(--color-text-primary)]">
                            Purchase Orders
                        </h2>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                            Showing {purchaseOrders.length} of {total} orders
                        </p>
                    </div>

                    <span className="text-xs text-[var(--color-text-muted)]">
                        Page {page} of {totalPages}
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[var(--color-text-muted)]">
                        <Loader2 size={20} className="animate-spin" />
                        Loading purchase orders...
                    </div>
                ) : purchaseOrders.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
                        <div className="mb-3 rounded-full bg-[var(--color-surface-secondary)] p-4">
                            <Package size={28} className="text-[var(--color-text-muted)]" />
                        </div>

                        <h3 className="font-semibold text-[var(--color-text-primary)]">
                            No purchase orders found
                        </h3>

                        <p className="mt-1 max-w-md text-sm text-[var(--color-text-muted)]">
                            {search || statusFilter || vendorFilter
                                ? 'Try changing your search or filters.'
                                : 'Create a purchase order to start replenishing your inventory.'}
                        </p>

                        {canManage && !search && !statusFilter && !vendorFilter && (
                            <button
                                type="button"
                                onClick={() => setFormOpen(true)}
                                className="mt-4 flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white"
                            >
                                <Plus size={17} />
                                Create Purchase Order
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1000px] text-left">
                                <thead className="bg-[var(--color-surface-secondary)]">
                                    <tr className="text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
                                        <th className="px-5 py-4 font-semibold">Purchase Order</th>
                                        <th className="px-5 py-4 font-semibold">Vendor</th>
                                        <th className="px-5 py-4 font-semibold">Order Date</th>
                                        <th className="px-5 py-4 font-semibold">Expected Delivery</th>
                                        <th className="px-5 py-4 font-semibold">Amount</th>
                                        <th className="px-5 py-4 font-semibold">Status</th>
                                        <th className="px-5 py-4 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[var(--color-border)]">
                                    {purchaseOrders.map((order) => (
                                        <tr
                                            key={order._id}
                                            className="transition hover:bg-[var(--color-surface-hover)]"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-[var(--color-text-primary)]">
                                                    {order.purchaseOrderNumber}
                                                </p>
                                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                    {order.items?.length || 0} product(s)
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-[var(--color-text-primary)]">
                                                    {order.vendor?.vendorName || '—'}
                                                </p>
                                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                    {order.vendor?.email || ''}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {formatDate(order.orderDate)}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {formatDate(order.expectedDeliveryDate)}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-[var(--color-text-primary)]">
                                                {formatCurrency(order.grandTotal)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[order.status] || ''}`}
                                                >
                                                    {formatStatus(order.status)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewDetails(order)}
                                                        disabled={detailsLoading}
                                                        title="View details"
                                                        className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-primary)] disabled:opacity-50"
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    {canManage && order.status === 'draft' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleStatusUpdate(order, 'ordered')}
                                                                disabled={saving}
                                                                title="Mark as ordered"
                                                                className="rounded-lg border border-blue-500/30 p-2 text-blue-400 transition hover:bg-blue-500/10 disabled:opacity-50"
                                                            >
                                                                <Truck size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => handleStatusUpdate(order, 'cancelled')}
                                                                disabled={saving}
                                                                title="Cancel order"
                                                                className="rounded-lg border border-red-500/30 p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </>
                                                    )}

                                                    {canManage && order.status === 'ordered' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={async () => {
                                                                    const loaded = await handleViewDetails(order)

                                                                    if (loaded) {
                                                                        setReceiveOpen(true)
                                                                    }
                                                                }}
                                                                disabled={detailsLoading}
                                                                title="Receive stock"
                                                                className="rounded-lg border border-emerald-500/30 p-2 text-emerald-400 transition hover:bg-emerald-500/10 disabled:opacity-50"
                                                            >
                                                                <Package size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => handleStatusUpdate(order, 'cancelled')}
                                                                disabled={saving}
                                                                title="Cancel order"
                                                                className="rounded-lg border border-red-500/30 p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </>
                                                    )}

                                                    {canManage && order.status === 'partially_received' && (
                                                        <button
                                                            type="button"
                                                            onClick={async () => {
                                                                const loaded = await handleViewDetails(order)

                                                                if (loaded) {
                                                                    setReceiveOpen(true)
                                                                }
                                                            }}
                                                            disabled={detailsLoading}
                                                            title="Receive remaining stock"
                                                            className="rounded-lg border border-emerald-500/30 p-2 text-emerald-400 transition hover:bg-emerald-500/10 disabled:opacity-50"
                                                        >
                                                            <Package size={16} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Page {page} of {totalPages}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                                    disabled={page <= 1 || loading}
                                    className="flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={16} />
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                                    disabled={page >= totalPages || loading}
                                    className="flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Create purchase order */}
            <PurchaseOrderForm
                open={formOpen}
                onClose={() => setFormOpen(false)}
                onSubmit={handleCreateOrder}
                saving={saving}
            />

            {/* Purchase order details */}
            <PurchaseOrderDetails
                open={detailsOpen}
                purchaseOrder={selectedOrder}
                onClose={() => setDetailsOpen(false)}
            />

            {/* Receive stock */}
            <ReceiveStockModal
                open={receiveOpen}
                purchaseOrder={selectedOrder}
                onClose={() => setReceiveOpen(false)}
                onSubmit={handleReceiveStock}
                saving={saving}
            />
        </div>
    )
}

export default Procurement

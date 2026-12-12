
import { useCallback, useEffect, useState } from 'react'
import {
    Plus,
    Search,
    ShoppingCart,
    Eye,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Package,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import salesOrderService from '../../services/salesOrderService'
import SalesOrderForm from '../../components/salesOrders/SalesOrderForm'
import SalesOrderDetails from '../../components/salesOrders/SalesOrderDetails'

const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'draft', label: 'Draft' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'partially_dispatched', label: 'Partially Dispatched' },
    { value: 'dispatched', label: 'Dispatched' },
    { value: 'cancelled', label: 'Cancelled' },
]

const statusStyles = {
    draft: 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]',
    confirmed: 'bg-blue-500/10 text-blue-600',
    partially_dispatched: 'bg-[var(--color-warning)]/10 text-[var(--color-warning)]',
    dispatched: 'bg-green-500/10 text-green-600',
    cancelled: 'bg-[var(--color-danger)]/10 text-[var(--color-danger)]',
}

const statusLabels = {
    draft: 'Draft',
    confirmed: 'Confirmed',
    partially_dispatched: 'Partially Dispatched',
    dispatched: 'Dispatched',
    cancelled: 'Cancelled',
}

const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(value) || 0)

const formatDate = (value) => {
    if (!value) return '—'

    return new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function SalesOrders() {
    const { user } = useAuth()
    const userRole = user?.role || 'staff'
    const canManageOrders = ['admin', 'manager'].includes(userRole)

    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [updating, setUpdating] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalOrders, setTotalOrders] = useState(0)

    const [showForm, setShowForm] = useState(false)
    const [showDetails, setShowDetails] = useState(false)
    const [selectedOrder, setSelectedOrder] = useState(null)

    const fetchOrders = useCallback(async () => {
        try {
            const response = await salesOrderService.getSalesOrders({
                page,
                limit: 10,
                search,
                status: statusFilter,
            })

            setOrders(response.data || [])
            setTotalPages(response.totalPages || 1)
            setTotalOrders(response.total || 0)
            setError('')
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load sales orders. Please try again.',
            )
        } finally {
            setLoading(false)
        }
    }, [page, search, statusFilter])

    useEffect(() => {
        let cancelled = false

        const loadOrders = async () => {
            try {
                const response = await salesOrderService.getSalesOrders({
                    page,
                    limit: 10,
                    search,
                    status: statusFilter,
                })

                if (!cancelled) {
                    setOrders(response.data || [])
                    setTotalPages(response.totalPages || 1)
                    setTotalOrders(response.total || 0)
                    setError('')
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load sales orders. Please try again.',
                    )
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        loadOrders()

        return () => {
            cancelled = true
        }
    }, [page, search, statusFilter])

    const handleSearch = (event) => {
        event.preventDefault()
        setPage(1)
        setSearch(searchInput.trim())
    }

    const handleStatusChange = (event) => {
        setStatusFilter(event.target.value)
        setPage(1)
    }

    const handleCreateOrder = async (orderData) => {
        setSaving(true)
        setError('')

        try {
            await salesOrderService.createSalesOrder(orderData)
            setShowForm(false)
            setSuccess('Sales order created successfully.')
            setPage(1)
            setSearch('')
            setSearchInput('')
            setStatusFilter('')
            await fetchOrders()
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to create sales order. Please try again.',
            )
            throw err
        } finally {
            setSaving(false)
        }
    }

    const handleViewOrder = async (orderId) => {
        setError('')

        try {
            const response = await salesOrderService.getSalesOrderById(orderId)
            setSelectedOrder(response.data || response)
            setShowDetails(true)
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load sales order details.',
            )
        }
    }

    const handleUpdateStatus = async (orderId, status) => {
        const actionLabel = status === 'confirmed' ? 'confirm' : 'cancel'

        const confirmed = window.confirm(
            `Are you sure you want to ${actionLabel} this sales order?`,
        )

        if (!confirmed) return

        setUpdating(true)
        setError('')
        setSuccess('')

        try {
            await salesOrderService.updateSalesOrderStatus(orderId, status)

            setShowDetails(false)
            setSelectedOrder(null)
            setSuccess(
                status === 'confirmed'
                    ? 'Sales order confirmed successfully.'
                    : 'Sales order cancelled successfully.',
            )

            await fetchOrders()
        } catch (err) {
            setError(
                err.response?.data?.message || `Unable to ${actionLabel} sales order.`,
            )
        } finally {
            setUpdating(false)
        }
    }

    const clearMessages = () => {
        setError('')
        setSuccess('')
    }

    const getItemCount = (order) =>
        (order.items || []).reduce(
            (total, item) => total + (Number(item.quantity) || 0),
            0,
        )

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <ShoppingCart
                            size={23}
                            className="text-[var(--color-primary)]"
                        />
                        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
                            Sales Orders
                        </h1>
                    </div>
                    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                        Manage customer orders and track order progress.
                    </p>
                </div>

                {canManageOrders && (
                    <button
                        type="button"
                        onClick={() => {
                            clearMessages()
                            setShowForm(true)
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                    >
                        <Plus size={18} />
                        Create Sales Order
                    </button>
                )}
            </div>

            {/* Messages */}
            {error && (
                <div className="flex items-start justify-between gap-3 rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5 p-3 text-sm text-[var(--color-danger)]">
                    <div className="flex items-start gap-2">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        onClick={clearMessages}
                        aria-label="Dismiss error"
                    >
                        <XCircle size={17} />
                    </button>
                </div>
            )}

            {success && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-600">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 size={18} />
                        <span>{success}</span>
                    </div>
                    <button
                        type="button"
                        onClick={clearMessages}
                        aria-label="Dismiss success message"
                    >
                        <XCircle size={17} />
                    </button>
                </div>
            )}

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                Total Sales Orders
                            </p>
                            <p className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {totalOrders}
                            </p>
                        </div>
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
                            <ShoppingCart size={22} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                Orders on This Page
                            </p>
                            <p className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {orders.length}
                            </p>
                        </div>
                        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-600">
                            <Package size={22} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row">
                <form
                    onSubmit={handleSearch}
                    className="flex flex-1 items-center gap-2"
                >
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                        />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(event) => setSearchInput(event.target.value)}
                            placeholder="Search order number, customer, phone..."
                            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-10 pr-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-soft)]"
                        />
                    </div>
                    <button
                        type="submit"
                        className="rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                    >
                        Search
                    </button>
                </form>

                <select
                    value={statusFilter}
                    onChange={handleStatusChange}
                    className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                >
                    {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={() => {
                        clearMessages()
                        fetchOrders()
                    }}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'animate-spin' : ''}
                    />
                    Refresh
                </button>
            </div>

            {/* Orders Table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
                    <h2 className="font-semibold text-[var(--color-text-primary)]">
                        Sales Order List
                    </h2>
                    <span className="text-xs text-[var(--color-text-muted)]">
                        {totalOrders} records
                    </span>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center gap-2 p-12 text-sm text-[var(--color-text-secondary)]">
                        <RefreshCw size={18} className="animate-spin" />
                        Loading sales orders...
                    </div>
                ) : orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center">
                        <div className="rounded-full bg-[var(--color-surface-secondary)] p-4">
                            <ShoppingCart
                                size={28}
                                className="text-[var(--color-text-muted)]"
                            />
                        </div>
                        <h3 className="mt-4 font-semibold text-[var(--color-text-primary)]">
                            No sales orders found
                        </h3>
                        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                            Try changing your search or status filter.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead className="bg-[var(--color-surface-secondary)]">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                                    <th className="px-5 py-3">Order Number</th>
                                    <th className="px-5 py-3">Customer</th>
                                    <th className="px-5 py-3">Order Date</th>
                                    <th className="px-5 py-3 text-center">Items</th>
                                    <th className="px-5 py-3 text-right">Grand Total</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3 text-center">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--color-border)]">
                                {orders.map((order) => (
                                    <tr
                                        key={order._id}
                                        className="transition hover:bg-[var(--color-surface-hover)]"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="text-sm font-semibold text-[var(--color-primary)]">
                                                {order.salesOrderNumber}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm font-medium text-[var(--color-text-primary)]">
                                                {order.customerName}
                                            </p>
                                            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                                                {order.customerPhone}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {formatDate(order.orderDate || order.createdAt)}
                                        </td>

                                        <td className="px-5 py-4 text-center text-sm text-[var(--color-text-secondary)]">
                                            {getItemCount(order)}
                                        </td>

                                        <td className="px-5 py-4 text-right text-sm font-semibold text-[var(--color-text-primary)]">
                                            {formatCurrency(order.grandTotal)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[order.status] || statusStyles.draft}`}
                                            >
                                                {statusLabels[order.status] || order.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-center">
                                            <button
                                                type="button"
                                                onClick={() => handleViewOrder(order._id)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-[var(--color-text-primary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                                            >
                                                <Eye size={15} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && orders.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-[var(--color-text-secondary)]">
                            Page {page} of {totalPages}
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPage((current) => Math.max(1, current - 1))}
                                disabled={page <= 1}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setPage((current) => Math.min(totalPages, current + 1))
                                }
                                disabled={page >= totalPages}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Create Form */}
            <SalesOrderForm
                open={showForm}
                onClose={() => setShowForm(false)}
                onSubmit={handleCreateOrder}
                saving={saving}
            />

            {/* Details */}
            <SalesOrderDetails
                open={showDetails}
                onClose={() => {
                    setShowDetails(false)
                    setSelectedOrder(null)
                }}
                order={selectedOrder}
                canManage={canManageOrders}
                updating={updating}
                onConfirm={(orderId) => handleUpdateStatus(orderId, 'confirmed')}
                onCancel={(orderId) => handleUpdateStatus(orderId, 'cancelled')}
            />
        </div>
    )
}

export default SalesOrders

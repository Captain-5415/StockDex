
import { useCallback, useEffect, useState } from 'react'
import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Package,
    Plus,
    RefreshCw,
    Search,
    Truck,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'
import dispatchService from '../../services/dispatchService'
import DispatchForm from '../../components/dispatch/DispatchForm'
import DispatchDetails from '../../components/dispatch/DispatchDetails'

const PAGE_SIZE = 10

const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'dispatched', label: 'Dispatched' },
    { value: 'in_transit', label: 'In Transit' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'failed', label: 'Failed' },
    { value: 'returned', label: 'Returned' },
]

const statusLabels = {
    dispatched: 'Dispatched',
    in_transit: 'In Transit',
    delivered: 'Delivered',
    failed: 'Failed',
    returned: 'Returned',
}

const statusStyles = {
    dispatched: 'bg-blue-500/10 text-blue-600',
    in_transit: 'bg-amber-500/10 text-amber-600',
    delivered: 'bg-green-500/10 text-green-600',
    failed: 'bg-red-500/10 text-red-600',
    returned: 'bg-gray-500/10 text-gray-600',
}

const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

const getTotalQuantity = (dispatch) =>
    (dispatch.items || []).reduce(
        (total, item) => total + Number(item.quantity || 0),
        0,
    )

function Dispatches() {
    const { user } = useAuth()
    const userRole = user?.role?.toLowerCase()

    const canManage = ['admin', 'manager'].includes(userRole)

    const [dispatches, setDispatches] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [updating, setUpdating] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('')

    const [page, setPage] = useState(1)
    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(1)

    const [formOpen, setFormOpen] = useState(false)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [selectedDispatch, setSelectedDispatch] = useState(null)

    const fetchDispatches = useCallback(async () => {
        setLoading(true)
        setError('')

        try {
            const params = {
                page,
                limit: PAGE_SIZE,
            }

            if (search) params.search = search
            if (statusFilter) params.status = statusFilter

            const response = await dispatchService.getDispatches(params)

            const records = response.data || []

            setDispatches(records)
            setTotal(response.total || 0)
            setTotalPages(Math.max(response.totalPages || 1, 1))

            if (records.length === 0 && page > 1) {
                setPage((current) => current - 1)
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load dispatches. Please try again.',
            )
        } finally {
            setLoading(false)
        }
    }, [page, search, statusFilter])

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchDispatches()
        }, 0)

        return () => clearTimeout(timer)
    }, [fetchDispatches])

    const clearMessages = () => {
        setError('')
        setSuccess('')
    }

    const handleSearch = (event) => {
        event.preventDefault()
        clearMessages()
        setPage(1)
        setSearch(searchInput.trim())
    }

    const handleStatusChange = (event) => {
        clearMessages()
        setPage(1)
        setStatusFilter(event.target.value)
    }

    const handleRefresh = () => {
        clearMessages()
        fetchDispatches()
    }

    const handleClearFilters = () => {
        clearMessages()
        setSearchInput('')
        setSearch('')
        setStatusFilter('')
        setPage(1)
    }

    const handleCreateDispatch = async (dispatchData) => {
        setSaving(true)
        clearMessages()

        try {
            const response =
                await dispatchService.createDispatch(dispatchData)

            setFormOpen(false)
            setSuccess(
                response.message ||
                'Dispatch created successfully.',
            )

            setSearchInput('')
            setSearch('')
            setStatusFilter('')
            setPage(1)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to create dispatch. Please try again.',
            )
            throw err
        } finally {
            setSaving(false)
        }
    }

    const handleViewDispatch = async (dispatchId) => {
        clearMessages()

        try {
            const response =
                await dispatchService.getDispatchById(dispatchId)

            setSelectedDispatch(response.data)
            setDetailsOpen(true)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load dispatch details.',
            )
        }
    }

    const handleUpdateStatus = async (newStatus) => {
        if (!selectedDispatch?._id) return

        setUpdating(true)
        clearMessages()

        try {
            const response =
                await dispatchService.updateDispatchStatus(
                    selectedDispatch._id,
                    newStatus,
                )

            setSelectedDispatch(response.data)

            setSuccess(
                response.message ||
                'Dispatch status updated successfully.',
            )

            await fetchDispatches()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to update dispatch status.',
            )
            throw err
        } finally {
            setUpdating(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
                        Dispatch Management
                    </h1>
                    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                        Manage shipments and track customer deliveries.
                    </p>
                </div>

                {canManage && (
                    <button
                        type="button"
                        onClick={() => {
                            clearMessages()
                            setFormOpen(true)
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                    >
                        <Plus size={18} />
                        Create Dispatch
                    </button>
                )}
            </div>

            {/* Notifications */}
            {error && (
                <div className="flex items-start justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => setError('')}
                        className="font-semibold"
                    >
                        ×
                    </button>
                </div>
            )}

            {success && (
                <div className="flex items-start justify-between gap-3 rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-600">
                    <span>{success}</span>
                    <button
                        type="button"
                        onClick={() => setSuccess('')}
                        className="font-semibold"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                Total Dispatches
                            </p>
                            <p className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {total}
                            </p>
                        </div>
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
                            <Truck size={22} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                Records on This Page
                            </p>
                            <p className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {dispatches.length}
                            </p>
                        </div>
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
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
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                            placeholder="Search dispatch, customer, tracking..."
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
                    onClick={handleRefresh}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-hover)] disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'animate-spin' : ''}
                    />
                    Refresh
                </button>

                {(search || statusFilter) && (
                    <button
                        type="button"
                        onClick={handleClearFilters}
                        className="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)]"
                    >
                        Clear
                    </button>
                )}
            </div>

            {/* Dispatch Table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
                    <h2 className="font-semibold text-[var(--color-text-primary)]">
                        Dispatch List
                    </h2>
                    <span className="text-xs text-[var(--color-text-muted)]">
                        {total} records
                    </span>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center gap-2 p-12 text-sm text-[var(--color-text-secondary)]">
                        <RefreshCw size={18} className="animate-spin" />
                        Loading dispatches...
                    </div>
                ) : dispatches.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center">
                        <div className="rounded-full bg-[var(--color-surface-secondary)] p-4">
                            <Truck
                                size={28}
                                className="text-[var(--color-text-muted)]"
                            />
                        </div>

                        <h3 className="mt-4 font-semibold text-[var(--color-text-primary)]">
                            No dispatches found
                        </h3>

                        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                            Try changing your search or status filter.
                        </p>

                        {canManage && (
                            <button
                                type="button"
                                onClick={() => setFormOpen(true)}
                                className="mt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline"
                            >
                                Create your first dispatch
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left">
                            <thead className="bg-[var(--color-surface-secondary)]">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                                    <th className="px-5 py-3">Dispatch Number</th>
                                    <th className="px-5 py-3">Customer</th>
                                    <th className="px-5 py-3">Sales Order</th>
                                    <th className="px-5 py-3">Dispatch Date</th>
                                    <th className="px-5 py-3 text-center">Items</th>
                                    <th className="px-5 py-3">Courier</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3 text-center">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--color-border)]">
                                {dispatches.map((dispatch) => (
                                    <tr
                                        key={dispatch._id}
                                        className="transition hover:bg-[var(--color-surface-hover)]"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="text-sm font-semibold text-[var(--color-primary)]">
                                                {dispatch.dispatchNumber}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm font-medium text-[var(--color-text-primary)]">
                                                {dispatch.customerName}
                                            </p>
                                            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                                                {dispatch.customerPhone || '—'}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {dispatch.salesOrder?.salesOrderNumber || '—'}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {formatDate(dispatch.dispatchDate || dispatch.createdAt)}
                                        </td>

                                        <td className="px-5 py-4 text-center text-sm text-[var(--color-text-secondary)]">
                                            {getTotalQuantity(dispatch)}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {dispatch.courierCompany || '—'}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[dispatch.status] ||
                                                    'bg-gray-500/10 text-gray-600'
                                                    }`}
                                            >
                                                {statusLabels[dispatch.status] || dispatch.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-center">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleViewDispatch(dispatch._id)
                                                }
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
                {!loading && dispatches.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-[var(--color-text-secondary)]">
                            Page {page} of {totalPages}
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setPage((current) =>
                                        Math.max(1, current - 1),
                                    )
                                }
                                disabled={page <= 1}
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-primary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setPage((current) =>
                                        Math.min(totalPages, current + 1),
                                    )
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

            {/* Create Dispatch Form */}
            <DispatchForm
                open={formOpen}
                onClose={() => setFormOpen(false)}
                onSubmit={handleCreateDispatch}
                saving={saving}
            />

            {/* Dispatch Details */}
            <DispatchDetails
                open={detailsOpen}
                onClose={() => setDetailsOpen(false)}
                dispatch={selectedDispatch}
                canManage={canManage}
                onUpdateStatus={handleUpdateStatus}
                updating={updating}
            />
        </div>
    )
}

export default Dispatches

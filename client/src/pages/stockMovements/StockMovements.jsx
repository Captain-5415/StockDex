
import { useCallback, useEffect, useState } from 'react'
import {
    Plus,
    Search,
    RefreshCw,
    ArrowLeftRight,
    ArrowDownToLine,
    ArrowUpFromLine,
    RotateCcw,
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    X,
    Filter,
    Eye,
    AlertCircle,
} from 'lucide-react'

import stockMovementService from '../../services/stockMovementService'
import StockMovementForm from '../../components/stockMovements/StockMovementForm'
import StockMovementDetails from '../../components/stockMovements/StockMovementDetails'
import { useAuth } from '../../context/useAuth'

const PAGE_SIZE = 10

const MOVEMENT_TYPES = [
    { value: 'stock_in', label: 'Stock In' },
    { value: 'stock_out', label: 'Stock Out' },
    { value: 'return', label: 'Product Return' },
    { value: 'damaged', label: 'Damaged Stock' },
    { value: 'adjustment', label: 'Adjustment' },
]

const formatDate = (date) => {
    if (!date) return '—'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return '—'

    return parsedDate.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

const formatMovementType = (type) =>
    MOVEMENT_TYPES.find((item) => item.value === type)?.label || type

const getMovementStyle = (type) => {
    if (['stock_in', 'return'].includes(type)) {
        return 'bg-green-500/10 text-green-600'
    }

    if (['stock_out', 'damaged'].includes(type)) {
        return 'bg-red-500/10 text-red-600'
    }

    return 'bg-blue-500/10 text-blue-600'
}

const getMovementIcon = (type) => {
    if (type === 'stock_in') return ArrowDownToLine
    if (type === 'stock_out') return ArrowUpFromLine
    if (type === 'return') return RotateCcw
    if (type === 'damaged') return AlertTriangle

    return ArrowLeftRight
}

function StockMovements() {
    const { user } = useAuth()

    const userRole = user?.role || 'staff'
    const canAdjustStock = ['admin', 'manager'].includes(userRole)

    const [movements, setMovements] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [movementType, setMovementType] = useState('')
    const [page, setPage] = useState(1)

    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(1)

    const [formOpen, setFormOpen] = useState(false)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [selectedMovement, setSelectedMovement] = useState(null)

    // Load stock movements
    const loadMovements = useCallback(async () => {
        try {
            const params = {
                page,
                limit: PAGE_SIZE,
            }

            if (movementType) params.movementType = movementType

            const response =
                await stockMovementService.getStockMovements(params)

            const movementList = response.data || []

            // Search populated product and user details on current page.
            const filteredList = search
                ? movementList.filter((movement) => {
                    const productName =
                        movement.product?.name || ''

                    const sku =
                        movement.product?.sku || ''

                    const performedBy =
                        movement.performedBy?.name || ''

                    const reference =
                        movement.reference || ''

                    const searchText = search.toLowerCase()

                    return [
                        productName,
                        sku,
                        performedBy,
                        reference,
                    ].some((value) =>
                        value.toLowerCase().includes(searchText)
                    )
                })
                : movementList

            setMovements(filteredList)
            setTotal(response.total || 0)
            setTotalPages(response.totalPages || 1)
            setError('')

            return movementList
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load stock movements. Please try again.'
            )

            return null
        } finally {
            setLoading(false)
        }
    }, [page, movementType, search])

    useEffect(() => {
        let cancelled = false

        const fetchMovements = async () => {
            const result = await loadMovements()

            if (cancelled) return

            if (result?.length === 0 && page > 1) {
                setPage((current) => current - 1)
            }
        }

        fetchMovements()

        return () => {
            cancelled = true
        }
    }, [loadMovements, page])

    // Search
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
        setMovementType('')
        setPage(1)
        setLoading(true)
    }

    // Refresh
    const handleRefresh = () => {
        setLoading(true)
        setSuccess('')
        loadMovements()
    }

    // Record movement
    const handleRecordMovement = async (type, movementData) => {
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const actions = {
                stock_in: stockMovementService.stockIn,
                stock_out: stockMovementService.stockOut,
                return: stockMovementService.returnStock,
                damaged: stockMovementService.recordDamagedStock,
                adjustment: stockMovementService.adjustStock,
            }

            if (type === 'adjustment' && !canAdjustStock) {
                throw new Error(
                    'You do not have permission to adjust stock.'
                )
            }

            const action = actions[type]

            if (!action) {
                throw new Error('Invalid stock movement type.')
            }

            const response = await action(movementData)

            setFormOpen(false)
            setSuccess(
                response.message || 'Stock movement recorded successfully.'
            )

            setLoading(true)
            setPage(1)
            setSearch('')
            setSearchInput('')
            setMovementType('')

            return response
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to record stock movement.'
            )

            throw err
        } finally {
            setSaving(false)
        }
    }

    const handleViewMovement = (movement) => {
        setSelectedMovement(movement)
        setDetailsOpen(true)
    }

    const hasFilters = Boolean(search || movementType)

    const stockInCount = movements.filter(
        (item) => item.movementType === 'stock_in'
    ).length

    const stockOutCount = movements.filter(
        (item) => item.movementType === 'stock_out'
    ).length


    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
                        Stock Movements
                    </h2>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                        Track and manage all inventory stock movements.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setError('')
                        setFormOpen(true)
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                >
                    <Plus size={19} />
                    Record Movement
                </button>
            </div>

            {/* Success */}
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

            {/* Error */}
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

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Total Movements
                            </p>
                            <h3 className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {total}
                            </h3>
                        </div>
                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
                            <ArrowLeftRight size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Stock In on This Page
                            </p>
                            <h3 className="mt-2 text-2xl font-bold text-green-600">
                                {stockInCount}
                            </h3>
                        </div>
                        <div className="rounded-xl bg-green-500/10 p-3 text-green-600">
                            <ArrowDownToLine size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Stock Out on This Page
                            </p>
                            <h3 className="mt-2 text-2xl font-bold text-red-600">
                                {stockOutCount}
                            </h3>
                        </div>
                        <div className="rounded-xl bg-red-500/10 p-3 text-red-600">
                            <ArrowUpFromLine size={23} />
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
                            placeholder="Search product, SKU, user or reference..."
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
                        title="Refresh movements"
                        aria-label="Refresh movements"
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
                        value={movementType}
                        onChange={(event) => {
                            setLoading(true)
                            setPage(1)
                            setMovementType(event.target.value)
                        }}
                        className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                    >
                        <option value="">All Movement Types</option>
                        {MOVEMENT_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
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

            {/* Movements table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">

                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
                    <h3 className="font-semibold text-[var(--color-text-primary)]">
                        Movement History
                    </h3>
                    <span className="text-xs text-[var(--color-text-muted)]">
                        {total} movements
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                        <RefreshCw
                            size={28}
                            className="animate-spin text-[var(--color-primary)]"
                        />
                        <p className="text-sm text-[var(--color-text-muted)]">
                            Loading stock movements...
                        </p>
                    </div>
                ) : movements.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
                        <ArrowLeftRight
                            size={42}
                            className="text-[var(--color-text-muted)]"
                        />
                        <h3 className="font-semibold text-[var(--color-text-primary)]">
                            No stock movements found
                        </h3>
                        <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
                            {hasFilters
                                ? 'Try changing your search or filters.'
                                : 'Record your first stock movement to see it here.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left">
                            <thead className="bg-[var(--color-surface-secondary)]">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                                    <th className="px-5 py-4">Product</th>
                                    <th className="px-5 py-4">Movement</th>
                                    <th className="px-5 py-4">Quantity</th>
                                    <th className="px-5 py-4">Previous</th>
                                    <th className="px-5 py-4">New Stock</th>
                                    <th className="px-5 py-4">Performed By</th>
                                    <th className="px-5 py-4">Date</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--color-border)]">
                                {movements.map((movement) => {
                                    const MovementIcon =
                                        getMovementIcon(movement.movementType)

                                    return (
                                        <tr
                                            key={movement._id}
                                            className="transition hover:bg-[var(--color-surface-hover)]"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                    {movement.product?.name || 'Unknown Product'}
                                                </p>
                                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                    SKU: {movement.product?.sku || '—'}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${getMovementStyle(movement.movementType)}`}>
                                                    <MovementIcon size={14} />
                                                    {formatMovementType(movement.movementType)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-[var(--color-text-primary)]">
                                                {movement.quantity}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {movement.previousQuantity}
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-[var(--color-text-primary)]">
                                                {movement.newQuantity}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {movement.performedBy?.name || '—'}
                                            </td>

                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {formatDate(movement.movementDate)}
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                <button
                                                    type="button"
                                                    title="View movement details"
                                                    aria-label="View movement details"
                                                    onClick={() =>
                                                        handleViewMovement(movement)
                                                    }
                                                    className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
                                                >
                                                    <Eye size={17} />
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && movements.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-[var(--color-text-muted)]">
                            Showing {(page - 1) * PAGE_SIZE + 1} to{' '}
                            {Math.min(page * PAGE_SIZE, total)} of {total} movements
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

            {/* Record movement form */}
            {formOpen && (
                <StockMovementForm
                    key="new-stock-movement"
                    open={formOpen}
                    onClose={() => {
                        if (saving) return
                        setFormOpen(false)
                    }}
                    onSubmit={handleRecordMovement}
                    saving={saving}
                    userRole={userRole}
                />
            )}

            {/* Movement details */}
            <StockMovementDetails
                open={detailsOpen}
                movement={selectedMovement}
                onClose={() => {
                    setDetailsOpen(false)
                    setSelectedMovement(null)
                }}
            />
        </div>
    )
}

export default StockMovements

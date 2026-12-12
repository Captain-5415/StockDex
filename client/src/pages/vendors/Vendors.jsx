
import { useCallback, useEffect, useState } from 'react'
import {
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    Building2,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    X,
    Filter,
    Eye,
    Users,
} from 'lucide-react'

import vendorService from '../../services/vendorService'
import VendorForm from '../../components/vendors/VendorForm'
import VendorDetails from '../../components/vendors/VendorDetails'
import DeleteVendorModal from '../../components/vendors/DeleteVendorModal'
import { useAuth } from '../../context/useAuth'

const PAGE_SIZE = 10

const formatDate = (date) => {
    if (!date) return '—'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return '—'

    return parsedDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function Vendors() {
    const { user } = useAuth()

    const userRole = user?.role || 'staff'
    const canManage = ['admin', 'manager'].includes(userRole)
    const canDelete = userRole === 'admin'

    const [vendors, setVendors] = useState([])

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Search and filters
    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [page, setPage] = useState(1)

    // Pagination
    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(1)

    // Vendor dialogs
    const [formOpen, setFormOpen] = useState(false)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [selectedVendor, setSelectedVendor] = useState(null)

    // Load vendors
    const loadVendors = useCallback(async () => {
        try {
            const params = {
                page,
                limit: PAGE_SIZE,
            }

            if (search) params.search = search
            if (statusFilter) params.status = statusFilter

            const response = await vendorService.getVendors(params)

            const vendorList = response.data || []

            setVendors(vendorList)
            setTotal(response.total || 0)
            setTotalPages(response.totalPages || 1)
            setError('')

            return {
                ...response,
                data: vendorList,
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load vendors. Please try again.'
            )

            return null
        } finally {
            setLoading(false)
        }
    }, [page, search, statusFilter])

    useEffect(() => {
        let cancelled = false

        const fetchVendors = async () => {
            const result = await loadVendors()

            if (cancelled) return

            if (result?.data?.length === 0 && page > 1) {
                setPage((current) => current - 1)
            }
        }

        fetchVendors()

        return () => {
            cancelled = true
        }
    }, [loadVendors, page])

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
        setStatusFilter('')
        setPage(1)
        setLoading(true)
    }

    // Add vendor
    const handleAddVendor = () => {
        setSelectedVendor(null)
        setError('')
        setFormOpen(true)
    }

    // Edit vendor
    const handleEditVendor = (vendor) => {
        setSelectedVendor(vendor)
        setDetailsOpen(false)
        setDeleteOpen(false)
        setError('')
        setFormOpen(true)
    }

    // View details
    const handleViewVendor = (vendor) => {
        setSelectedVendor(vendor)
        setDetailsOpen(true)
    }

    // Create or update vendor
    const handleSaveVendor = async (vendorData) => {
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            if (selectedVendor) {
                await vendorService.updateVendor(
                    selectedVendor._id,
                    vendorData
                )

                setSuccess('Vendor updated successfully.')
            } else {
                await vendorService.createVendor(vendorData)

                setSuccess('Vendor created successfully.')
            }

            setFormOpen(false)
            setSelectedVendor(null)
            setLoading(true)

            if (page !== 1) {
                setPage(1)
            } else {
                await loadVendors()
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save vendor. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    // Delete confirmation
    const handleDeleteClick = (vendor) => {
        setSelectedVendor(vendor)
        setDeleteOpen(true)
    }

    // Delete vendor
    const handleDeleteVendor = async (vendorId) => {
        setDeleting(true)
        setSuccess('')
        setError('')

        try {
            const response = await vendorService.deleteVendor(vendorId)

            setSuccess(
                response.message || 'Vendor processed successfully.'
            )

            setDeleteOpen(false)
            setSelectedVendor(null)
            setLoading(true)

            const refreshed = await loadVendors()

            if (refreshed?.data?.length === 0 && page > 1) {
                setPage((current) => current - 1)
            }
        } finally {
            setDeleting(false)
        }
    }

    // Refresh
    const handleRefresh = () => {
        setLoading(true)
        setSuccess('')
        loadVendors()
    }

    const activeCount = vendors.filter(
        (vendor) => vendor.status === 'active'
    ).length

    const inactiveCount = vendors.filter(
        (vendor) => vendor.status === 'inactive'
    ).length

    const hasFilters = Boolean(search || statusFilter)

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
                        Vendors
                    </h2>

                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                        Manage your suppliers and vendor relationships.
                    </p>
                </div>

                {canManage && (
                    <button
                        type="button"
                        onClick={handleAddVendor}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                    >
                        <Plus size={19} />
                        Add Vendor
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Total Vendors
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {total}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
                            <Building2 size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Active on This Page
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-green-600">
                                {activeCount}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-green-500/10 p-3 text-green-600">
                            <Users size={23} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Inactive on This Page
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-gray-500">
                                {inactiveCount}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-gray-500/10 p-3 text-gray-500">
                            <Users size={23} />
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
                            placeholder="Search vendor name, contact, phone, email or GST..."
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
                        title="Refresh vendors"
                        aria-label="Refresh vendors"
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

            {/* Vendors table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">

                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
                    <h3 className="font-semibold text-[var(--color-text-primary)]">
                        Vendor List
                    </h3>

                    <span className="text-xs text-[var(--color-text-muted)]">
                        {total} vendors
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                        <RefreshCw
                            size={28}
                            className="animate-spin text-[var(--color-primary)]"
                        />

                        <p className="text-sm text-[var(--color-text-muted)]">
                            Loading vendors...
                        </p>
                    </div>
                ) : vendors.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
                        <Building2
                            size={42}
                            className="text-[var(--color-text-muted)]"
                        />

                        <h3 className="font-semibold text-[var(--color-text-primary)]">
                            No vendors found
                        </h3>

                        <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
                            {hasFilters
                                ? 'Try changing your search or filters.'
                                : 'Start by adding your first vendor.'}
                        </p>

                        {!hasFilters && canManage && (
                            <button
                                type="button"
                                onClick={handleAddVendor}
                                className="mt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline"
                            >
                                Add your first vendor
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left">
                            <thead className="bg-[var(--color-surface-secondary)]">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                                    <th className="px-5 py-4">Vendor</th>
                                    <th className="px-5 py-4">Contact Person</th>
                                    <th className="px-5 py-4">Phone</th>
                                    <th className="px-5 py-4">Email</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Created</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--color-border)]">
                                {vendors.map((vendor) => (
                                    <tr
                                        key={vendor._id}
                                        className="transition hover:bg-[var(--color-surface-hover)]"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                                                    <Building2 size={20} />
                                                </div>

                                                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                    {vendor.vendorName}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {vendor.contactPerson || '—'}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {vendor.phone || '—'}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {vendor.email || '—'}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${vendor.status === 'active'
                                                    ? 'bg-green-500/10 text-green-600'
                                                    : 'bg-gray-500/10 text-gray-500'
                                                    }`}
                                            >
                                                {vendor.status === 'active'
                                                    ? 'Active'
                                                    : 'Inactive'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {formatDate(vendor.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    type="button"
                                                    title="View vendor details"
                                                    aria-label={`View ${vendor.vendorName}`}
                                                    onClick={() => handleViewVendor(vendor)}
                                                    className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {canManage && (
                                                    <button
                                                        type="button"
                                                        title="Edit vendor"
                                                        aria-label={`Edit ${vendor.vendorName}`}
                                                        onClick={() => handleEditVendor(vendor)}
                                                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-amber-500/10 hover:text-amber-600"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>
                                                )}

                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        title="Delete vendor"
                                                        aria-label={`Delete ${vendor.vendorName}`}
                                                        onClick={() => handleDeleteClick(vendor)}
                                                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-red-500/10 hover:text-red-600"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && vendors.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-[var(--color-text-muted)]">
                            Showing {(page - 1) * PAGE_SIZE + 1} to{' '}
                            {Math.min(page * PAGE_SIZE, total)} of {total} vendors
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

            {/* Add / Edit vendor */}
            {formOpen && (
                <VendorForm
                    key={selectedVendor?._id || 'new-vendor'}
                    open={formOpen}
                    vendor={selectedVendor}
                    onClose={() => {
                        if (saving) return

                        setFormOpen(false)
                        setSelectedVendor(null)
                    }}
                    onSubmit={handleSaveVendor}
                    saving={saving}
                />
            )}

            {/* Vendor details */}
            <VendorDetails
                open={detailsOpen}
                vendor={selectedVendor}
                onClose={() => {
                    setDetailsOpen(false)
                    setSelectedVendor(null)
                }}
                onEdit={handleEditVendor}
            />

            {/* Delete confirmation */}
            <DeleteVendorModal
                open={deleteOpen}
                vendor={selectedVendor}
                onClose={() => {
                    if (deleting) return

                    setDeleteOpen(false)
                    setSelectedVendor(null)
                }}
                onConfirm={handleDeleteVendor}
                deleting={deleting}
            />
        </div>
    )
}

export default Vendors

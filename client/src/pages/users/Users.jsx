
import { useCallback, useEffect, useState } from 'react'
import {
    Users as UsersIcon,
    UserCheck,
    Clock,
    UserRound,
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Filter,
    Check,
    X,
    Trash2,
    AlertCircle,
    ShieldCheck,
    Shield,
    Power,
} from 'lucide-react'

import userService from '../../services/userService'
import DeleteUserModal from '../../components/users/DeleteUserModal'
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

const formatLabel = (value) => {
    if (!value) return '—'

    return value.charAt(0).toUpperCase() + value.slice(1)
}

function Users() {
    const { user: currentUser } = useAuth()

    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [savingUserId, setSavingUserId] = useState(null)
    const [deleting, setDeleting] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Search and filters
    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [roleFilter, setRoleFilter] = useState('')
    const [approvalFilter, setApprovalFilter] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [page, setPage] = useState(1)

    // Pagination
    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(1)

    // Global statistics
    const [statistics, setStatistics] = useState({
        total: 0,
        pending: 0,
        active: 0,
    })

    // Delete dialog
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState(null)

    // Load users and statistics
    const loadUsers = useCallback(async () => {
        try {
            const params = {
                page,
                limit: PAGE_SIZE,
            }

            if (search) params.search = search
            if (roleFilter) params.role = roleFilter
            if (approvalFilter) params.approvalStatus = approvalFilter
            if (statusFilter) params.status = statusFilter

            const [
                response,
                totalResponse,
                pendingResponse,
                activeResponse,
            ] = await Promise.all([
                userService.getUsers(params),
                userService.getUsers({ limit: 1 }),
                userService.getUsers({
                    approvalStatus: 'pending',
                    limit: 1,
                }),
                userService.getUsers({
                    status: 'active',
                    approvalStatus: 'approved',
                    limit: 1,
                }),
            ])

            const userList = response.data || []

            setUsers(userList)
            setTotal(response.total || 0)
            setTotalPages(response.totalPages || 1)

            setStatistics({
                total: totalResponse.total || 0,
                pending: pendingResponse.total || 0,
                active: activeResponse.total || 0,
            })

            setError('')

            return {
                ...response,
                data: userList,
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load users. Please try again.'
            )

            return null
        } finally {
            setLoading(false)
        }
    }, [page, search, roleFilter, approvalFilter, statusFilter])

    useEffect(() => {
        let cancelled = false

        const fetchUsers = async () => {
            const result = await loadUsers()

            if (cancelled) return

            if (result?.data?.length === 0 && page > 1) {
                setPage((current) => current - 1)
            }
        }

        fetchUsers()

        return () => {
            cancelled = true
        }
    }, [loadUsers, page])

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
        setRoleFilter('')
        setApprovalFilter('')
        setStatusFilter('')
        setPage(1)
        setLoading(true)
    }

    // Refresh
    const handleRefresh = () => {
        setLoading(true)
        setSuccess('')
        loadUsers()
    }

    // Check whether a row belongs to the logged-in Admin
    const isCurrentUser = (targetUser) => (
        String(targetUser._id) ===
        String(currentUser?._id || currentUser?.id)
    )

    // Run user management action
    const runUserAction = async (targetUser, action) => {
        setSaving(true)
        setSavingUserId(targetUser._id)
        setError('')
        setSuccess('')

        try {
            let response

            if (action === 'approve') {
                response = await userService.approveUser(targetUser._id)
            } else if (action === 'reject') {
                response = await userService.rejectUser(targetUser._id)
            } else if (action === 'activate') {
                response = await userService.updateUserStatus(
                    targetUser._id,
                    'active'
                )
            } else if (action === 'deactivate') {
                response = await userService.updateUserStatus(
                    targetUser._id,
                    'inactive'
                )
            }

            setSuccess(
                response?.message ||
                `User ${action}d successfully.`
            )

            await loadUsers()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to ${action} user. Please try again.`
            )
        } finally {
            setSaving(false)
            setSavingUserId(null)
        }
    }

    // Approve user
    const handleApprove = (targetUser) => {
        runUserAction(targetUser, 'approve')
    }

    // Reject user
    const handleReject = (targetUser) => {
        runUserAction(targetUser, 'reject')
    }

    // Activate or deactivate account
    const handleStatusChange = (targetUser, status) => {
        runUserAction(targetUser, status)
    }

    // Open delete confirmation
    const handleDeleteClick = (targetUser) => {
        if (isCurrentUser(targetUser)) return

        setSelectedUser(targetUser)
        setDeleteOpen(true)
    }

    // Delete user
    const handleDeleteUser = async (userId) => {
        setDeleting(true)
        setSuccess('')
        setError('')

        try {
            const response = await userService.deleteUser(userId)

            setSuccess(response.message || 'User deleted successfully.')

            setDeleteOpen(false)
            setSelectedUser(null)
            setLoading(true)

            await loadUsers()
        } finally {
            setDeleting(false)
        }
    }

    // Refresh after closing delete dialog
    const handleCloseDelete = () => {
        if (deleting) return

        setDeleteOpen(false)
        setSelectedUser(null)
    }

    const hasFilters = Boolean(
        search || roleFilter || approvalFilter || statusFilter
    )

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div>
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
                    User Management
                </h2>

                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    Manage user accounts, registration requests, and access permissions.
                </p>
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

                {/* Total users */}
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Total Users
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {statistics.total}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
                            <UsersIcon size={23} />
                        </div>
                    </div>
                </div>

                {/* Pending approvals */}
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Pending Approvals
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-amber-600">
                                {statistics.pending}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-amber-500/10 p-3 text-amber-600">
                            <Clock size={23} />
                        </div>
                    </div>
                </div>

                {/* Active users */}
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[var(--color-text-muted)]">
                                Active Users
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-green-600">
                                {statistics.active}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-green-500/10 p-3 text-green-600">
                            <UserCheck size={23} />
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
                            placeholder="Search name, email, or phone..."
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
                        title="Refresh users"
                        aria-label="Refresh users"
                        className="inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                    >
                        <RefreshCw
                            size={18}
                            className={loading ? 'animate-spin' : ''}
                        />
                    </button>
                </form>

                {/* Filters */}
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">

                    <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
                        <Filter size={17} />
                        Filters:
                    </div>

                    <select
                        value={roleFilter}
                        onChange={(event) => {
                            setLoading(true)
                            setPage(1)
                            setRoleFilter(event.target.value)
                        }}
                        className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                    >
                        <option value="">All Roles</option>
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                        <option value="staff">Staff</option>
                    </select>

                    <select
                        value={approvalFilter}
                        onChange={(event) => {
                            setLoading(true)
                            setPage(1)
                            setApprovalFilter(event.target.value)
                        }}
                        className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
                    >
                        <option value="">All Approval Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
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
                        <option value="">All Account Statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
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

            {/* Users table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">

                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
                    <h3 className="font-semibold text-[var(--color-text-primary)]">
                        Registered Users
                    </h3>

                    <span className="text-xs text-[var(--color-text-muted)]">
                        {total} users
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                        <RefreshCw
                            size={28}
                            className="animate-spin text-[var(--color-primary)]"
                        />

                        <p className="text-sm text-[var(--color-text-muted)]">
                            Loading users...
                        </p>
                    </div>
                ) : users.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
                        <UsersIcon
                            size={42}
                            className="text-[var(--color-text-muted)]"
                        />

                        <h3 className="font-semibold text-[var(--color-text-primary)]">
                            No users found
                        </h3>

                        <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
                            {hasFilters
                                ? 'Try changing your search or filters.'
                                : 'New user registration requests will appear here.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1100px] text-left">

                            <thead className="bg-[var(--color-surface-secondary)]">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                                    <th className="px-5 py-4">User</th>
                                    <th className="px-5 py-4">Phone</th>
                                    <th className="px-5 py-4">Role</th>
                                    <th className="px-5 py-4">Approval</th>
                                    <th className="px-5 py-4">Account Status</th>
                                    <th className="px-5 py-4">Joined</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--color-border)]">

                                {users.map((targetUser) => {
                                    const isSelf = isCurrentUser(targetUser)
                                    const isPending =
                                        targetUser.approvalStatus === 'pending'
                                    const isApproved =
                                        targetUser.approvalStatus === 'approved'
                                    const isActive =
                                        targetUser.status === 'active'

                                    const rowSaving =
                                        savingUserId === targetUser._id

                                    return (
                                        <tr
                                            key={targetUser._id}
                                            className="transition hover:bg-[var(--color-surface-hover)]"
                                        >

                                            {/* User information */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                                                        <UserRound size={20} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                            {targetUser.name}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                                                            {targetUser.email}
                                                        </p>

                                                        {isSelf && (
                                                            <span className="text-xs font-semibold text-[var(--color-primary)]">
                                                                You
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Phone */}
                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {targetUser.phone || '—'}
                                            </td>

                                            {/* Role */}
                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                                                    {targetUser.role === 'admin' ? (
                                                        <ShieldCheck size={13} />
                                                    ) : targetUser.role === 'manager' ? (
                                                        <Shield size={13} />
                                                    ) : (
                                                        <UserRound size={13} />
                                                    )}

                                                    {formatLabel(targetUser.role)}
                                                </span>
                                            </td>

                                            {/* Approval status */}
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${isPending
                                                        ? 'bg-amber-500/10 text-amber-600'
                                                        : targetUser.approvalStatus === 'approved'
                                                            ? 'bg-green-500/10 text-green-600'
                                                            : 'bg-red-500/10 text-red-600'
                                                        }`}
                                                >
                                                    {formatLabel(targetUser.approvalStatus)}
                                                </span>
                                            </td>

                                            {/* Account status */}
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${isActive
                                                        ? 'bg-green-500/10 text-green-600'
                                                        : targetUser.status === 'suspended'
                                                            ? 'bg-red-500/10 text-red-600'
                                                            : 'bg-gray-500/10 text-gray-500'
                                                        }`}
                                                >
                                                    {formatLabel(targetUser.status)}
                                                </span>
                                            </td>

                                            {/* Joined */}
                                            <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                                {formatDate(targetUser.createdAt)}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-1">

                                                    {isPending && !isSelf && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                title="Approve registration"
                                                                aria-label={`Approve ${targetUser.name}`}
                                                                disabled={saving}
                                                                onClick={() => handleApprove(targetUser)}
                                                                className="rounded-lg p-2 text-green-600 transition hover:bg-green-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                {rowSaving ? (
                                                                    <RefreshCw size={17} className="animate-spin" />
                                                                ) : (
                                                                    <Check size={18} />
                                                                )}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title="Reject registration"
                                                                aria-label={`Reject ${targetUser.name}`}
                                                                disabled={saving}
                                                                onClick={() => handleReject(targetUser)}
                                                                className="rounded-lg p-2 text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                <X size={18} />
                                                            </button>
                                                        </>
                                                    )}

                                                    {isApproved && !isSelf && (
                                                        <button
                                                            type="button"
                                                            title={isActive ? 'Deactivate account' : 'Activate account'}
                                                            aria-label={`${isActive ? 'Deactivate' : 'Activate'} ${targetUser.name}`}
                                                            disabled={saving}
                                                            onClick={() =>
                                                                handleStatusChange(
                                                                    targetUser,
                                                                    isActive ? 'deactivate' : 'activate'
                                                                )
                                                            }
                                                            className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${isActive
                                                                ? 'text-amber-600 hover:bg-amber-500/10'
                                                                : 'text-green-600 hover:bg-green-500/10'
                                                                }`}
                                                        >
                                                            {rowSaving ? (
                                                                <RefreshCw size={17} className="animate-spin" />
                                                            ) : (
                                                                <Power size={17} />
                                                            )}
                                                        </button>
                                                    )}

                                                    {!isSelf && (
                                                        <button
                                                            type="button"
                                                            title="Delete user"
                                                            aria-label={`Delete ${targetUser.name}`}
                                                            disabled={saving || deleting}
                                                            onClick={() => handleDeleteClick(targetUser)}
                                                            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-red-500/10 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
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
                {!loading && users.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-xs text-[var(--color-text-muted)]">
                            Showing {(page - 1) * PAGE_SIZE + 1} to{' '}
                            {Math.min(page * PAGE_SIZE, total)} of {total} users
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

            {/* Delete confirmation */}
            <DeleteUserModal
                open={deleteOpen}
                user={selectedUser}
                onClose={handleCloseDelete}
                onConfirm={handleDeleteUser}
                deleting={deleting}
            />

        </div>
    )
}

export default Users

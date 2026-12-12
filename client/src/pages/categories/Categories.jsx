
import { useCallback, useEffect, useState } from 'react'
import {
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    Tags,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
    X,
    Filter,
} from 'lucide-react'

import categoryService from '../../services/categoryService'
import CategoryForm from '../../components/categories/CategoryForm'
import DeleteCategoryModal from '../../components/categories/DeleteCategoryModal'
import { useAuth } from '../../context/useAuth'

const PAGE_SIZE = 10

const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function Categories() {
    const { user } = useAuth()

    const userRole = user?.role || 'staff'
    const canManage = ['admin', 'manager'].includes(userRole)
    const canDelete = userRole === 'admin'

    const [categories, setCategories] = useState([])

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

    // Category dialogs
    const [formOpen, setFormOpen] = useState(false)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState(null)

    // Load categories
    const loadCategories = useCallback(async () => {
        try {
            const params = {
                page,
                limit: PAGE_SIZE,
            }

            if (search) params.search = search
            if (statusFilter) params.status = statusFilter

            const response = await categoryService.getCategories(params)

            const categoryList = response.data || []

            setCategories(categoryList)
            setTotal(response.total || 0)
            setTotalPages(response.totalPages || 1)
            setError('')

            return {
                ...response,
                data: categoryList,
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load categories. Please try again.'
            )

            return null
        } finally {
            setLoading(false)
        }
    }, [page, search, statusFilter])

    useEffect(() => {
        let cancelled = false

        const fetchCategories = async () => {
            const result = await loadCategories()

            if (cancelled) return

            if (result?.data?.length === 0 && page > 1) {
                setPage((current) => current - 1)
            }
        }

        fetchCategories()

        return () => {
            cancelled = true
        }
    }, [loadCategories, page])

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
        setStatusFilter('')
        setPage(1)
        setLoading(true)
    }

    // Open add form
    const handleAddCategory = () => {
        setSelectedCategory(null)
        setError('')
        setFormOpen(true)
    }

    // Open edit form
    const handleEditCategory = (category) => {
        setSelectedCategory(category)
        setError('')
        setFormOpen(true)
    }

    // Create or update category
    const handleSaveCategory = async (categoryData) => {
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            if (selectedCategory) {
                await categoryService.updateCategory(
                    selectedCategory._id,
                    categoryData
                )

                setSuccess('Category updated successfully.')
            } else {
                await categoryService.createCategory(categoryData)

                setSuccess('Category created successfully.')
            }

            setFormOpen(false)
            setSelectedCategory(null)
            setLoading(true)

            if (page !== 1) {
                setPage(1)
            } else {
                await loadCategories()
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save category. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    // Open delete confirmation
    const handleDeleteClick = (category) => {
        setSelectedCategory(category)
        setDeleteOpen(true)
    }

    // Delete category
    const handleDeleteCategory = async (category) => {
        setDeleting(true)
        setSuccess('')
        setError('')

        try {
            const response = await categoryService.deleteCategory(
                category._id
            )

            setSuccess(
                response.message || 'Category deleted successfully.'
            )

            setDeleteOpen(false)
            setSelectedCategory(null)
            setLoading(true)

            const refreshed = await loadCategories()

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
        loadCategories()
    }

    const activeCount = categories.filter(
        (category) => category.status === 'active'
    ).length

    const inactiveCount = categories.filter(
        (category) => category.status === 'inactive'
    ).length

    const hasFilters = Boolean(search || statusFilter)

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
                        Categories
                    </h2>

                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                        Organize and manage your product categories.
                    </p>
                </div>

                {canManage && (
                    <button
                        type="button"
                        onClick={handleAddCategory}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
                    >
                        <Plus size={19} />
                        Add Category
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
                                Total Categories
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-[var(--color-text-primary)]">
                                {total}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
                            <Tags size={23} />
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
                            <Tags size={23} />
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
                            <Tags size={23} />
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
                            placeholder="Search category name..."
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
                        title="Refresh categories"
                        aria-label="Refresh categories"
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

            {/* Categories table */}
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">

                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
                    <h3 className="font-semibold text-[var(--color-text-primary)]">
                        Category List
                    </h3>

                    <span className="text-xs text-[var(--color-text-muted)]">
                        {total} categories
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                        <RefreshCw
                            size={28}
                            className="animate-spin text-[var(--color-primary)]"
                        />

                        <p className="text-sm text-[var(--color-text-muted)]">
                            Loading categories...
                        </p>
                    </div>
                ) : categories.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
                        <Tags
                            size={42}
                            className="text-[var(--color-text-muted)]"
                        />

                        <h3 className="font-semibold text-[var(--color-text-primary)]">
                            No categories found
                        </h3>

                        <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
                            {hasFilters
                                ? 'Try changing your search or filters.'
                                : 'Start by adding your first category.'}
                        </p>

                        {!hasFilters && canManage && (
                            <button
                                type="button"
                                onClick={handleAddCategory}
                                className="mt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline"
                            >
                                Add your first category
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] text-left">
                            <thead className="bg-[var(--color-surface-secondary)]">
                                <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Description</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Created</th>
                                    {(canManage || canDelete) && (
                                        <th className="px-5 py-4 text-right">
                                            Actions
                                        </th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--color-border)]">
                                {categories.map((category) => (
                                    <tr
                                        key={category._id}
                                        className="transition hover:bg-[var(--color-surface-hover)]"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                                                    <Tags size={20} />
                                                </div>

                                                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                                    {category.name}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="max-w-sm px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            <p className="line-clamp-2">
                                                {category.description || '—'}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${category.status === 'active'
                                                    ? 'bg-green-500/10 text-green-600'
                                                    : 'bg-gray-500/10 text-gray-500'
                                                    }`}
                                            >
                                                {category.status === 'active'
                                                    ? 'Active'
                                                    : 'Inactive'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                                            {formatDate(category.createdAt)}
                                        </td>

                                        {(canManage || canDelete) && (
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    {canManage && (
                                                        <button
                                                            type="button"
                                                            title="Edit category"
                                                            aria-label={`Edit ${category.name}`}
                                                            onClick={() =>
                                                                handleEditCategory(category)
                                                            }
                                                            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-amber-500/10 hover:text-amber-600"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>
                                                    )}

                                                    {canDelete && (
                                                        <button
                                                            type="button"
                                                            title="Delete category"
                                                            aria-label={`Delete ${category.name}`}
                                                            onClick={() =>
                                                                handleDeleteClick(category)
                                                            }
                                                            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-red-500/10 hover:text-red-600"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && categories.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-[var(--color-text-muted)]">
                            Showing {(page - 1) * PAGE_SIZE + 1} to{' '}
                            {Math.min(page * PAGE_SIZE, total)} of {total} categories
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

            {/* Add / Edit category */}
            {formOpen && (
                <CategoryForm
                    key={selectedCategory?._id || 'new-category'}
                    open={formOpen}
                    category={selectedCategory}
                    onClose={() => {
                        if (saving) return

                        setFormOpen(false)
                        setSelectedCategory(null)
                    }}
                    onSubmit={handleSaveCategory}
                    saving={saving}
                />
            )}

            {/* Delete confirmation */}
            <DeleteCategoryModal
                open={deleteOpen}
                category={selectedCategory}
                onClose={() => {
                    if (deleting) return

                    setDeleteOpen(false)
                    setSelectedCategory(null)
                }}
                onConfirm={handleDeleteCategory}
                deleting={deleting}
            />
        </div>
    )
}

export default Categories

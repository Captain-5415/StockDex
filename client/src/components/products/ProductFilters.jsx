
import { Search, X, SlidersHorizontal } from 'lucide-react'

function ProductFilters({
    search,
    onSearchChange,
    category,
    onCategoryChange,
    status,
    onStatusChange,
    categories = [],
    onClear,
}) {
    const hasFilters = search || category || status

    return (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal
                        size={18}
                        className="text-[var(--color-primary)]"
                    />
                    <h3 className="font-semibold text-white">
                        Filters
                    </h3>
                </div>

                {hasFilters && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="flex items-center gap-1 text-sm text-[var(--color-text-secondary)] transition hover:text-white"
                    >
                        <X size={15} />
                        Clear filters
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                {/* Search */}
                <div>
                    <label
                        htmlFor="product-search"
                        className="mb-2 block text-sm text-[var(--color-text-secondary)]"
                    >
                        Search Products
                    </label>

                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                        />

                        <input
                            id="product-search"
                            type="search"
                            value={search}
                            onChange={(event) => onSearchChange(event.target.value)}
                            placeholder="Name, SKU, brand or barcode..."
                            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] py-2.5 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)]"
                        />
                    </div>
                </div>

                {/* Category */}
                <div>
                    <label
                        htmlFor="product-category"
                        className="mb-2 block text-sm text-[var(--color-text-secondary)]"
                    >
                        Category
                    </label>

                    <select
                        id="product-category"
                        value={category}
                        onChange={(event) => onCategoryChange(event.target.value)}
                        className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2.5 text-sm text-white outline-none focus:border-[var(--color-primary)]"
                    >
                        <option value="">All Categories</option>

                        {categories.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Status */}
                <div>
                    <label
                        htmlFor="product-status"
                        className="mb-2 block text-sm text-[var(--color-text-secondary)]"
                    >
                        Status
                    </label>

                    <select
                        id="product-status"
                        value={status}
                        onChange={(event) => onStatusChange(event.target.value)}
                        className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2.5 text-sm text-white outline-none focus:border-[var(--color-primary)]"
                    >
                        <option value="">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
            </div>
        </div>
    )
}

export default ProductFilters

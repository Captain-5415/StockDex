
import {
    Eye,
    Pencil,
    Trash2,
    Package,
    ImageOff,
} from 'lucide-react'

function ProductTable({
    products = [],
    inventory = {},
    loading = false,
    userRole,
    onView,
    onEdit,
    onDelete,
}) {
    const canEdit = ['admin', 'manager'].includes(userRole)
    const canDelete = userRole === 'admin'

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(Number(value) || 0)

    if (loading) {
        return (
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-12 text-center">
                <Package
                    size={30}
                    className="mx-auto animate-pulse text-[var(--color-primary)]"
                />
                <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
                    Loading products...
                </p>
            </div>
        )
    }

    return (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-sm">
                    <thead className="border-b border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-secondary)]">
                        <tr>
                            <th className="px-5 py-4 font-medium">Product</th>
                            <th className="px-5 py-4 font-medium">Category</th>
                            <th className="px-5 py-4 font-medium">Price</th>
                            <th className="px-5 py-4 font-medium">Stock</th>
                            <th className="px-5 py-4 font-medium">Status</th>
                            <th className="px-5 py-4 text-right font-medium">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-[var(--color-border)]">
                        {products.length > 0 ? (
                            products.map((product) => {
                                const stockRecord = inventory[product._id]
                                const quantity = stockRecord?.quantity ?? null
                                const reorderLevel = Number(product.reorderLevel ?? 10)

                                const stockStatus =
                                    quantity === null
                                        ? 'Unknown'
                                        : quantity === 0
                                            ? 'Out of Stock'
                                            : quantity <= reorderLevel
                                                ? 'Low Stock'
                                                : 'In Stock'

                                return (
                                    <tr
                                        key={product._id}
                                        className="transition-colors hover:bg-[var(--color-surface-hover)]/50"
                                    >
                                        {/* Product information */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-background)]">
                                                    {product.imageUrl ? (
                                                        <img
                                                            src={product.imageUrl}
                                                            alt={product.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <ImageOff
                                                            size={19}
                                                            className="text-[var(--color-text-muted)]"
                                                        />
                                                    )}
                                                </div>

                                                <div>
                                                    <p className="font-medium text-white">
                                                        {product.name}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                        SKU: {product.sku}
                                                    </p>
                                                    {product.brand && (
                                                        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                                            {product.brand}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        {/* Category */}
                                        <td className="px-5 py-4 text-[var(--color-text-secondary)]">
                                            {product.category?.name || 'Uncategorized'}
                                        </td>

                                        {/* Selling price */}
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-white">
                                                {formatCurrency(product.sellingPrice)}
                                            </p>
                                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                                Cost: {formatCurrency(product.costPrice)}
                                            </p>
                                        </td>

                                        {/* Stock */}
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-white">
                                                {quantity === null ? '—' : quantity}
                                                {quantity !== null && (
                                                    <span className="ml-1 text-xs font-normal text-[var(--color-text-muted)]">
                                                        {product.unit}
                                                    </span>
                                                )}
                                            </p>

                                            <p
                                                className={`mt-1 text-xs ${stockStatus === 'Out of Stock'
                                                        ? 'text-red-400'
                                                        : stockStatus === 'Low Stock'
                                                            ? 'text-yellow-400'
                                                            : stockStatus === 'In Stock'
                                                                ? 'text-emerald-400'
                                                                : 'text-[var(--color-text-muted)]'
                                                    }`}
                                            >
                                                {stockStatus}
                                            </p>
                                        </td>

                                        {/* Product status */}
                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${product.status === 'active'
                                                        ? 'bg-emerald-500/10 text-emerald-400'
                                                        : 'bg-slate-500/10 text-slate-400'
                                                    }`}
                                            >
                                                {product.status === 'active' ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>

                                        {/* Actions */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => onView(product)}
                                                    title="View product"
                                                    aria-label={`View ${product.name}`}
                                                    className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-blue-500/10 hover:text-blue-400"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {canEdit && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onEdit(product)}
                                                        title="Edit product"
                                                        aria-label={`Edit ${product.name}`}
                                                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-yellow-500/10 hover:text-yellow-400"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>
                                                )}

                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onDelete(product)}
                                                        title="Delete product"
                                                        aria-label={`Delete ${product.name}`}
                                                        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-red-500/10 hover:text-red-400"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })
                        ) : (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-6 py-14 text-center"
                                >
                                    <Package
                                        size={32}
                                        className="mx-auto text-[var(--color-text-muted)]"
                                    />
                                    <p className="mt-3 font-medium text-white">
                                        No products found
                                    </p>
                                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                                        Try changing your search or filters.
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default ProductTable

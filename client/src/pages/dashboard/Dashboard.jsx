
import { useEffect, useState } from 'react'
import {
    Package,
    Boxes,
    Users,
    ShoppingCart,
    IndianRupee,
    AlertTriangle,
    Truck,
    RefreshCw,
} from 'lucide-react'

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts'

import { useAuth } from '../../context/useAuth'
import dashboardService from '../../services/dashboardService'

const Dashboard = () => {
    const { user } = useAuth()

    const [dashboardData, setDashboardData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')



    useEffect(() => {
        let cancelled = false

        dashboardService.getStats()
            .then((response) => {
                if (cancelled) return

                if (!response.success) {
                    throw new Error(
                        response.message || 'Failed to load dashboard statistics.'
                    )
                }

                setDashboardData(response.data)
                setError('')
            })
            .catch((err) => {
                if (cancelled) return

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    'Unable to load dashboard statistics.'
                )
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false)
                }
            })

        return () => {
            cancelled = true
        }
    }, [])

    const handleRetry = () => {
        setLoading(true)
        setError('')

        dashboardService.getStats()
            .then((response) => {
                if (!response.success) {
                    throw new Error(
                        response.message || 'Failed to load dashboard statistics.'
                    )
                }

                setDashboardData(response.data)
            })
            .catch((err) => {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    'Unable to load dashboard statistics.'
                )
            })
            .finally(() => {
                setLoading(false)
            })
    }



    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(value || 0)

    const stats = [
        {
            title: 'Total Products',
            value: dashboardData?.summary?.totalProducts ?? 0,
            icon: Package,
            color: 'text-blue-400',
            bg: 'bg-blue-500/10',
        },
        {
            title: 'Total Categories',
            value: dashboardData?.summary?.totalCategories ?? 0,
            icon: Boxes,
            color: 'text-purple-400',
            bg: 'bg-purple-500/10',
        },
        {
            title: 'Total Vendors',
            value: dashboardData?.summary?.totalVendors ?? 0,
            icon: Users,
            color: 'text-cyan-400',
            bg: 'bg-cyan-500/10',
        },
        {
            title: 'Sales Orders',
            value: dashboardData?.summary?.totalSalesOrders ?? 0,
            icon: ShoppingCart,
            color: 'text-green-400',
            bg: 'bg-green-500/10',
        },
        {
            title: 'Inventory Quantity',
            value: dashboardData?.inventory?.totalQuantity ?? 0,
            icon: Boxes,
            color: 'text-indigo-400',
            bg: 'bg-indigo-500/10',
        },
        {
            title: 'Inventory Value',
            value: formatCurrency(
                dashboardData?.inventory?.totalInventoryValue
            ),
            icon: IndianRupee,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
        },
    ]


    const formatStatus = (status) =>
        status
            .split('_')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')

    const purchaseOrderChartData = Object.entries(
        dashboardData?.orders?.purchaseOrderStatuses || {}
    ).map(([status, count]) => ({
        status: formatStatus(status),
        count,
    }))

    const salesOrderChartData = Object.entries(
        dashboardData?.orders?.salesOrderStatuses || {}
    ).map(([status, count]) => ({
        status: formatStatus(status),
        count,
    }))

    const dispatchChartData = Object.entries(
        dashboardData?.orders?.dispatchStatuses || {}
    ).map(([status, count]) => ({
        status: formatStatus(status),
        count,
    }))


    const lowStockProducts =
        dashboardData?.inventory?.lowStockProducts || []

    const outOfStockProducts =
        dashboardData?.inventory?.outOfStockProducts || []

    const stockAlertProducts = [
        ...lowStockProducts.map((item) => ({
            ...item,
            stockStatus: 'Low Stock',
        })),
        ...outOfStockProducts.map((item) => ({
            ...item,
            stockStatus: 'Out of Stock',
        })),
    ]

    const recentStockMovements =
        dashboardData?.recentStockMovements || []

    const formatMovementType = (type) =>
        type
            ?.split('_')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ') || 'Unknown'

    const formatDate = (date) => {
        if (!date) return '—'

        const parsedDate = new Date(date)

        if (Number.isNaN(parsedDate.getTime())) return '—'

        return parsedDate.toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
        })
    }




    return (
        <div className="w-full text-white">


            {/* Main Content */}
            <main className="mx-auto max-w-7xl px-6 py-10">

                {/* Welcome Section */}
                <div className="mb-8">
                    <p className="text-sm text-blue-400">
                        Overview
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                        Welcome, {user?.name}!
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                        Here's your StockDex workspace.
                    </p>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="rounded-xl border border-slate-800 bg-[#101827] p-10 text-center">
                        <RefreshCw
                            className="mx-auto animate-spin text-blue-400"
                            size={28}
                        />
                        <p className="mt-4 text-sm text-slate-400">
                            Loading dashboard statistics...
                        </p>
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-6">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="text-red-400" />
                            <p className="text-sm text-red-300">
                                {error}
                            </p>
                        </div>

                        <button
                            onClick={handleRetry}
                            className="mt-4 flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/20"
                        >
                            <RefreshCw size={15} />
                            Try Again
                        </button>
                    </div>
                )}

                {/* Dashboard Statistics */}
                {!loading && !error && dashboardData && (
                    <>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                            {stats.map((stat) => {
                                const Icon = stat.icon

                                return (
                                    <div
                                        key={stat.title}
                                        className="rounded-xl border border-slate-800 bg-[#101827] p-6 transition hover:border-blue-500/50"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm text-slate-400">
                                                {stat.title}
                                            </p>

                                            <div className={`rounded-lg p-3 ${stat.bg}`}>
                                                <Icon
                                                    size={21}
                                                    className={stat.color}
                                                />
                                            </div>
                                        </div>

                                        <h3 className="mt-5 break-words text-2xl font-bold">
                                            {stat.value}
                                        </h3>

                                        <p className="mt-2 text-xs text-slate-500">
                                            Live database statistics
                                        </p>
                                    </div>
                                )
                            })}

                        </div>

                        {/* Inventory Alerts */}
                        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <div className="rounded-xl border border-yellow-500/20 bg-[#101827] p-6">
                                <div className="flex items-center gap-3">
                                    <AlertTriangle className="text-yellow-400" size={22} />
                                    <p className="text-sm text-slate-400">
                                        Low Stock Products
                                    </p>
                                </div>

                                <h3 className="mt-4 text-3xl font-bold text-yellow-400">
                                    {dashboardData.inventory.lowStockCount}
                                </h3>
                            </div>

                            <div className="rounded-xl border border-red-500/20 bg-[#101827] p-6">
                                <div className="flex items-center gap-3">
                                    <Package className="text-red-400" size={22} />
                                    <p className="text-sm text-slate-400">
                                        Out of Stock Products
                                    </p>
                                </div>

                                <h3 className="mt-4 text-3xl font-bold text-red-400">
                                    {dashboardData.inventory.outOfStockCount}
                                </h3>
                            </div>

                        </div>

                        {/* Pending Operations */}
                        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">

                            <div className="rounded-xl border border-slate-800 bg-[#101827] p-6">
                                <div className="flex items-center gap-3">
                                    <ShoppingCart className="text-blue-400" size={22} />
                                    <p className="text-sm text-slate-400">
                                        Pending Purchase Orders
                                    </p>
                                </div>

                                <h3 className="mt-4 text-3xl font-bold">
                                    {dashboardData.orders.pendingPurchaseOrders}
                                </h3>
                            </div>

                            <div className="rounded-xl border border-slate-800 bg-[#101827] p-6">
                                <div className="flex items-center gap-3">
                                    <Truck className="text-purple-400" size={22} />
                                    <p className="text-sm text-slate-400">
                                        Pending Dispatches
                                    </p>
                                </div>

                                <h3 className="mt-4 text-3xl font-bold">
                                    {dashboardData.orders.pendingDispatches}
                                </h3>
                            </div>

                        </div>



                        {/* Analytics Charts */}
                        <div className="mt-10">
                            <div className="mb-6">
                                <p className="text-sm text-blue-400">Analytics</p>
                                <h3 className="mt-1 text-xl font-bold">
                                    Orders & Dispatch Overview
                                </h3>
                                <p className="mt-1 text-sm text-slate-400">
                                    Current status distribution from your database.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                                {/* Purchase Order Chart */}
                                {[
                                    {
                                        title: 'Purchase Orders',
                                        data: purchaseOrderChartData,
                                        color: '#60A5FA',
                                    },
                                    {
                                        title: 'Sales Orders',
                                        data: salesOrderChartData,
                                        color: '#34D399',
                                    },
                                    {
                                        title: 'Dispatches',
                                        data: dispatchChartData,
                                        color: '#C084FC',
                                    },
                                ].map((chart) => {
                                    const hasData = chart.data.some(
                                        (item) => item.count > 0
                                    )

                                    return (
                                        <div
                                            key={chart.title}
                                            className="rounded-xl border border-slate-800 bg-[#101827] p-5"
                                        >
                                            <h4 className="mb-5 font-semibold">
                                                {chart.title}
                                            </h4>

                                            {hasData ? (
                                                <ResponsiveContainer width="100%" height={260}>
                                                    <BarChart
                                                        data={chart.data}
                                                        margin={{
                                                            top: 10,
                                                            right: 10,
                                                            left: -20,
                                                            bottom: 5,
                                                        }}
                                                    >
                                                        <CartesianGrid
                                                            strokeDasharray="3 3"
                                                            stroke="#263449"
                                                            vertical={false}
                                                        />

                                                        <XAxis
                                                            dataKey="status"
                                                            stroke="#94A3B8"
                                                            tick={{ fontSize: 11 }}
                                                            interval={0}
                                                            angle={-20}
                                                            textAnchor="end"
                                                            height={65}
                                                        />

                                                        <YAxis
                                                            stroke="#94A3B8"
                                                            tick={{ fontSize: 11 }}
                                                            allowDecimals={false}
                                                        />

                                                        <Tooltip
                                                            contentStyle={{
                                                                backgroundColor: '#101827',
                                                                border: '1px solid #334155',
                                                                borderRadius: '8px',
                                                                color: '#fff',
                                                            }}
                                                        />

                                                        <Bar
                                                            dataKey="count"
                                                            name="Orders"
                                                            fill={chart.color}
                                                            radius={[5, 5, 0, 0]}
                                                        />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <div className="flex h-[260px] items-center justify-center">
                                                    <p className="text-sm text-slate-500">
                                                        No records available yet.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}

                            </div>
                        </div>

                        {/* Stock Alerts Table */}
                        <div className="mt-10">
                            <div className="mb-6">
                                <p className="text-sm text-blue-400">Inventory Monitoring</p>
                                <h3 className="mt-1 text-xl font-bold">
                                    Stock Alerts
                                </h3>
                                <p className="mt-1 text-sm text-slate-400">
                                    Products that need inventory attention.
                                </p>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101827]">
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[650px] text-left text-sm">
                                        <thead className="border-b border-slate-800 bg-slate-900/50 text-slate-400">
                                            <tr>
                                                <th className="px-6 py-4 font-medium">Product</th>
                                                <th className="px-6 py-4 font-medium">SKU</th>
                                                <th className="px-6 py-4 font-medium">Available</th>
                                                <th className="px-6 py-4 font-medium">Reorder Level</th>
                                                <th className="px-6 py-4 font-medium">Status</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-slate-800">
                                            {stockAlertProducts.length > 0 ? (
                                                stockAlertProducts.map((item) => (
                                                    <tr
                                                        key={item._id}
                                                        className="transition hover:bg-slate-800/40"
                                                    >
                                                        <td className="px-6 py-4 font-medium text-white">
                                                            {item.product?.name || 'Unknown Product'}
                                                        </td>

                                                        <td className="px-6 py-4 text-slate-400">
                                                            {item.product?.sku || '—'}
                                                        </td>

                                                        <td className="px-6 py-4 font-semibold text-white">
                                                            {item.quantity}
                                                        </td>

                                                        <td className="px-6 py-4 text-slate-400">
                                                            {item.reorderLevel ?? '—'}
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <span
                                                                className={`rounded-full px-3 py-1 text-xs font-medium ${item.stockStatus === 'Out of Stock'
                                                                    ? 'bg-red-500/10 text-red-400'
                                                                    : 'bg-yellow-500/10 text-yellow-400'
                                                                    }`}
                                                            >
                                                                {item.stockStatus}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={5}
                                                        className="px-6 py-10 text-center text-slate-500"
                                                    >
                                                        <Package className="mx-auto mb-3 text-emerald-400" size={28} />
                                                        No stock alerts. All products are above their reorder levels.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Recent Stock Movements */}
                        <div className="mt-10">
                            <div className="mb-6">
                                <p className="text-sm text-blue-400">Inventory Activity</p>
                                <h3 className="mt-1 text-xl font-bold">
                                    Recent Stock Movements
                                </h3>
                                <p className="mt-1 text-sm text-slate-400">
                                    Latest inventory transactions across StockDex.
                                </p>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#101827]">
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[850px] text-left text-sm">
                                        <thead className="border-b border-slate-800 bg-slate-900/50 text-slate-400">
                                            <tr>
                                                <th className="px-6 py-4 font-medium">Product</th>
                                                <th className="px-6 py-4 font-medium">Movement</th>
                                                <th className="px-6 py-4 font-medium">Quantity</th>
                                                <th className="px-6 py-4 font-medium">Previous</th>
                                                <th className="px-6 py-4 font-medium">New Stock</th>
                                                <th className="px-6 py-4 font-medium">Performed By</th>
                                                <th className="px-6 py-4 font-medium">Date</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-slate-800">
                                            {recentStockMovements.length > 0 ? (
                                                recentStockMovements.map((movement) => (
                                                    <tr
                                                        key={movement._id}
                                                        className="transition hover:bg-slate-800/40"
                                                    >
                                                        <td className="px-6 py-4">
                                                            <p className="font-medium text-white">
                                                                {movement.product?.name || 'Unknown Product'}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {movement.product?.sku || '—'}
                                                            </p>
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                                                                {formatMovementType(movement.movementType)}
                                                            </span>
                                                        </td>

                                                        <td className="px-6 py-4 font-semibold text-white">
                                                            {movement.quantity}
                                                        </td>

                                                        <td className="px-6 py-4 text-slate-400">
                                                            {movement.previousQuantity}
                                                        </td>

                                                        <td className="px-6 py-4 text-slate-300">
                                                            {movement.newQuantity}
                                                        </td>

                                                        <td className="px-6 py-4 text-slate-400">
                                                            {movement.performedBy?.name || 'System'}
                                                        </td>

                                                        <td className="px-6 py-4 whitespace-nowrap text-slate-400">
                                                            {formatDate(movement.movementDate)}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={7}
                                                        className="px-6 py-10 text-center text-slate-500"
                                                    >
                                                        No stock movements recorded yet.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                    </>
                )}

                {/* Account Information */}
                <div className="mt-8 rounded-xl border border-slate-800 bg-[#101827] p-6">

                    <h3 className="text-lg font-semibold">
                        Account Information
                    </h3>

                    <div className="mt-5 grid gap-5 sm:grid-cols-3">
                        <div>
                            <p className="text-xs text-slate-500">Name</p>
                            <p className="mt-1 text-sm">{user?.name}</p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">Email</p>
                            <p className="mt-1 break-all text-sm">{user?.email}</p>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">Role</p>
                            <p className="mt-1 text-sm capitalize">{user?.role}</p>
                        </div>
                    </div>

                </div>

            </main>
        </div>
    )
}

export default Dashboard

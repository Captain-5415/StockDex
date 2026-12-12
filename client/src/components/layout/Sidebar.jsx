
import {
    LayoutDashboard,
    Package,
    Tags,
    ArrowLeftRight,
    Truck,
    ShoppingCart,
    ClipboardList,
    Users,
    ChevronLeft,
    ChevronRight,
    X,
    Boxes,
    Warehouse,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'
import { NavLink } from 'react-router-dom'


const navigationItems = [
    {
        title: 'OVERVIEW',
        items: [
            {
                label: 'Dashboard',
                path: '/dashboard',
                icon: LayoutDashboard,
                roles: ['admin', 'manager', 'staff'],
            },
        ],
    },
    {
        title: 'INVENTORY',
        items: [
            {
                label: 'Products',
                path: '/products',
                icon: Package,
                roles: ['admin', 'manager', 'staff'],
            },
            {
                label: 'Inventory',
                path: '/inventory',
                icon: Warehouse,
                roles: ['admin', 'manager', 'staff'],
            },
            {
                label: 'Categories',
                path: '/categories',
                icon: Tags,
                roles: ['admin', 'manager'],
            },
            {
                label: 'Stock Movements',
                path: '/stock-movements',
                icon: ArrowLeftRight,
                roles: ['admin', 'manager', 'staff'],
            },
        ],
    },
    {
        title: 'OPERATIONS',
        items: [
            {
                label: 'Vendors',
                path: '/vendors',
                icon: Users,
                roles: ['admin', 'manager', 'staff'],
            },
            {
                label: 'Procurement',
                path: '/procurement',
                icon: ShoppingCart,
                roles: ['admin', 'manager', 'staff'],
            },
            {
                label: 'Sales Orders',
                path: '/sales-orders',
                icon: ClipboardList,
                roles: ['admin', 'manager', 'staff'],
            },
            {
                label: 'Dispatch',
                path: '/dispatch',
                icon: Truck,
                roles: ['admin', 'manager', 'staff'],
            },
        ],
    },
    {
        title: 'ADMINISTRATION',
        items: [
            {
                label: 'Users',
                path: '/users',
                icon: Users,
                roles: ['admin'],
            },
        ],
    },
]


function Sidebar({
    collapsed = false,
    mobileOpen = false,
    onToggleCollapse,
    onCloseMobile,
}) {
    const { user } = useAuth()

    const userRole = user?.role || 'staff'

    const visibleSections = navigationItems
        .map((section) => ({
            ...section,
            items: section.items.filter((item) =>
                item.roles.includes(userRole),
            ),
        }))
        .filter((section) => section.items.length > 0)

    return (
        <>
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation overlay"
                    onClick={onCloseMobile}
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                />
            )}

            <aside
                className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          border-r border-[var(--color-border)]
          bg-[var(--color-surface-secondary)]
          transition-all duration-300
          ${collapsed ? 'w-[76px]' : 'w-[260px]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
            >
                {/* Brand */}
                <div className="flex h-[72px] items-center justify-between border-b border-[var(--color-border)] px-5">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)] text-white">
                            <Boxes size={21} />
                        </div>

                        {!collapsed && (
                            <span className="whitespace-nowrap text-xl font-bold tracking-wide text-white">
                                Stock<span className="text-[var(--color-primary)]">Dex</span>
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Close sidebar"
                        className="rounded-lg p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
                    {visibleSections.map((section) => (
                        <div key={section.title}>
                            {!collapsed && (
                                <h3 className="mb-3 px-3 text-[10px] font-semibold tracking-[0.16em] text-[var(--color-text-muted)]">
                                    {section.title}
                                </h3>
                            )}

                            <div className="space-y-1">
                                {section.items.map((item) => {
                                    const Icon = item.icon

                                    return (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            end={item.path === '/dashboard'}
                                            onClick={onCloseMobile}
                                            title={collapsed ? item.label : undefined}
                                            className={({ isActive }) =>
                                                `
                          flex items-center gap-3 rounded-lg px-3 py-3
                          text-sm font-medium transition-colors
                          ${isActive
                                                    ? 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
                                                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-white'
                                                }
                          ${collapsed ? 'justify-center' : ''}
                        `
                                            }
                                        >
                                            <Icon size={19} className="shrink-0" />

                                            {!collapsed && (
                                                <span className="whitespace-nowrap">
                                                    {item.label}
                                                </span>
                                            )}
                                        </NavLink>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Collapse button - desktop only */}
                <div className="hidden border-t border-[var(--color-border)] p-3 lg:block">
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        className="flex w-full items-center justify-center gap-3 rounded-lg px-3 py-3 text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-white"
                    >
                        {collapsed ? (
                            <ChevronRight size={19} />
                        ) : (
                            <>
                                <ChevronLeft size={19} />
                                <span>Collapse sidebar</span>
                            </>
                        )}
                    </button>
                </div>
            </aside>
        </>
    )
}

export default Sidebar

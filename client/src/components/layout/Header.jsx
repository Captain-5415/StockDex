
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
    Menu,
    Search,
    Bell,
    ChevronDown,
    UserRound,
    Settings,
    LogOut,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'

function Header({ onMenuClick }) {
    const { user, logout } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()

    const [profileOpen, setProfileOpen] = useState(false)

    const pageTitles = {
        '/dashboard': 'Dashboard',
        '/products': 'Products',
        '/categories': 'Categories',
        '/inventory': 'Inventory',
        '/stock-movements': 'Stock Movements',
        '/users': 'User Management',
        '/vendors': 'Vendors',
        '/procurement': 'Procurement',
        '/sales-orders': 'Sales Orders',
        '/dispatch': 'Dispatch',
    }

    const currentPage =
        pageTitles[location.pathname] || 'StockDex'

    const initials = user?.name
        ? user.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
        : 'U'

    const handleLogout = () => {
        logout()
        navigate('/login', { replace: true })
    }

    return (
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-background)]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">

            {/* Left section */}
            <div className="flex min-w-0 items-center gap-4">

                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Open navigation menu"
                    className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-white lg:hidden"
                >
                    <Menu size={22} />
                </button>

                <div className="min-w-0">
                    <h1 className="truncate text-lg font-semibold text-white sm:text-xl">
                        {currentPage}
                    </h1>

                    <p className="hidden text-xs text-[var(--color-text-muted)] sm:block">
                        StockDex / {currentPage}
                    </p>
                </div>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-2 sm:gap-4">

                {/* Search - visual placeholder for future functionality */}
                <button
                    type="button"
                    aria-label="Search"
                    title="Search"
                    className="hidden rounded-lg p-2.5 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-white sm:block"
                >
                    <Search size={19} />
                </button>

                {/* Notifications - visual placeholder for future functionality */}
                <button
                    type="button"
                    aria-label="Notifications"
                    title="Notifications"
                    className="relative rounded-lg p-2.5 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-white"
                >
                    <Bell size={19} />
                </button>

                {/* Profile dropdown */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setProfileOpen((previous) => !previous)}
                        aria-expanded={profileOpen}
                        aria-haspopup="true"
                        className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-[var(--color-surface-hover)] sm:gap-3"
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-sm font-semibold text-[var(--color-primary)]">
                            {initials}
                        </div>

                        <div className="hidden text-left sm:block">
                            <p className="max-w-[140px] truncate text-sm font-medium text-white">
                                {user?.name || 'User'}
                            </p>
                            <p className="text-xs capitalize text-[var(--color-text-muted)]">
                                {user?.role || 'Staff'}
                            </p>
                        </div>

                        <ChevronDown
                            size={16}
                            className={`hidden text-[var(--color-text-secondary)] transition-transform sm:block ${profileOpen ? 'rotate-180' : ''
                                }`}
                        />
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 top-full mt-3 w-56 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 shadow-xl">

                            <div className="border-b border-[var(--color-border)] px-4 py-3">
                                <p className="truncate text-sm font-semibold text-white">
                                    {user?.name || 'User'}
                                </p>
                                <p className="truncate text-xs text-[var(--color-text-muted)]">
                                    {user?.email || ''}
                                </p>
                            </div>

                            <button
                                type="button"
                                disabled
                                title="Profile page will be added later"
                                className="flex w-full cursor-not-allowed items-center gap-3 px-4 py-3 text-sm text-[var(--color-text-muted)] opacity-60"
                            >
                                <UserRound size={17} />
                                Profile
                            </button>

                            <button
                                type="button"
                                disabled
                                title="Settings page will be added later"
                                className="flex w-full cursor-not-allowed items-center gap-3 px-4 py-3 text-sm text-[var(--color-text-muted)] opacity-60"
                            >
                                <Settings size={17} />
                                Settings
                            </button>

                            <div className="my-1 border-t border-[var(--color-border)]" />

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[var(--color-danger)] transition-colors hover:bg-[var(--color-surface-hover)]"
                            >
                                <LogOut size={17} />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}

export default Header

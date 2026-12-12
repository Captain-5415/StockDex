
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

function AppLayout() {
    const [collapsed, setCollapsed] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    const handleToggleCollapse = () => {
        setCollapsed((previous) => !previous)
    }

    const handleCloseMobile = () => {
        setMobileOpen(false)
    }

    return (
        <div className="min-h-screen bg-[var(--color-background)]">

            {/* Sidebar */}
            <Sidebar
                collapsed={collapsed}
                mobileOpen={mobileOpen}
                onToggleCollapse={handleToggleCollapse}
                onCloseMobile={handleCloseMobile}
            />

            {/* Main application area */}
            <div
                className={`
          min-h-screen transition-all duration-300
          ${collapsed ? 'lg:ml-[76px]' : 'lg:ml-[260px]'}
        `}
            >
                {/* Header */}
                <Header
                    onMenuClick={() => setMobileOpen(true)}
                />

                {/* Page content */}
                <main className="min-h-[calc(100vh-72px)] p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default AppLayout

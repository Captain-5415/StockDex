
import {
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    CalendarDays,
    Clock3,
    BadgeCheck,
    CircleUserRound,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'

function Profile() {
    const { user } = useAuth()

    const initials = user?.name
        ? user.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
        : 'U'

    const formatDate = (date) => {
        if (!date) return 'Not available'

        const parsedDate = new Date(date)

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not available'
        }

        return parsedDate.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    const details = [
        {
            label: 'Full Name',
            value: user?.name || 'Not available',
            icon: UserRound,
        },
        {
            label: 'Email Address',
            value: user?.email || 'Not available',
            icon: Mail,
        },
        {
            label: 'Phone Number',
            value: user?.phone || 'Not provided',
            icon: Phone,
        },
        {
            label: 'Account Role',
            value: user?.role || 'Not available',
            icon: ShieldCheck,
            capitalize: true,
        },
        {
            label: 'Account Status',
            value: user?.status || 'Not available',
            icon: BadgeCheck,
            capitalize: true,
        },
        {
            label: 'Approval Status',
            value: user?.approvalStatus || 'Not available',
            icon: CircleUserRound,
            capitalize: true,
        },
    ]

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div>
                <h2 className="text-2xl font-bold text-white">
                    My Profile
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    View your personal and account information.
                </p>
            </div>

            {/* Profile overview */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-3xl font-bold text-[var(--color-primary)]">
                        {initials}
                    </div>

                    <div className="text-center sm:text-left">
                        <h3 className="text-xl font-semibold text-white">
                            {user?.name || 'User'}
                        </h3>

                        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                            {user?.email || ''}
                        </p>

                        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                            <span className="rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-medium capitalize text-[var(--color-primary)]">
                                {user?.role || 'Staff'}
                            </span>

                            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium capitalize text-emerald-400">
                                {user?.status || 'Unknown'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Personal information */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-white">
                        Personal Information
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                        Your registered account details.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {details.map((item) => {
                        const Icon = item.icon

                        return (
                            <div
                                key={item.label}
                                className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4"
                            >
                                <div className="rounded-lg bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]">
                                    <Icon size={18} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-[var(--color-text-muted)]">
                                        {item.label}
                                    </p>
                                    <p className={`mt-1 break-words text-sm font-medium text-white ${item.capitalize ? 'capitalize' : ''}`}>
                                        {item.value}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Account activity */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                <h3 className="mb-5 text-lg font-semibold text-white">
                    Account Activity
                </h3>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]">
                            <Clock3 size={19} />
                        </div>
                        <div>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                Last Login
                            </p>
                            <p className="mt-1 text-sm font-medium text-white">
                                {formatDate(user?.lastLogin)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]">
                            <CalendarDays size={19} />
                        </div>
                        <div>
                            <p className="text-xs text-[var(--color-text-muted)]">
                                Account Type
                            </p>
                            <p className="mt-1 text-sm font-medium capitalize text-white">
                                {user?.role || 'Not available'} Account
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile

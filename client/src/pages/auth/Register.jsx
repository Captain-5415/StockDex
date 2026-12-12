
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
    Boxes,
    User,
    Mail,
    Phone,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    ShieldCheck,
    CheckCircle2,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'

const Register = () => {
    const { register, isAuthenticated } = useAuth()

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: 'staff',
    })

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [registrationSuccess, setRegistrationSuccess] = useState(false)

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />
    }

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }))

        setError('')
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')

        if (formData.name.trim().length < 2) {
            setError('Name must contain at least 2 characters.')
            return
        }

        if (!formData.phone.trim()) {
            setError('Please enter your phone number.')
            return
        }

        if (!/^\+?[1-9]\d{7,14}$/.test(formData.phone.trim())) {
            setError('Please enter a valid phone number with country code if needed.')
            return
        }

        if (formData.password.length < 8) {
            setError('Password must contain at least 8 characters.')
            return
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        try {
            setSubmitting(true)

            await register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                password: formData.password,
                role: formData.role,
            })

            setRegistrationSuccess(true)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to complete registration. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#080D19] px-4 py-10">

            <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-800 bg-[#101827] shadow-2xl md:grid-cols-2">

                {/* Left branding section */}
                <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-950 via-[#102A56] to-[#0B1220] p-10 md:flex">

                    <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

                    <div className="relative z-10 flex items-center gap-3">
                        <div className="rounded-xl bg-blue-500 p-3">
                            <Boxes size={28} className="text-white" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-wide text-white">
                                StockDex
                            </h1>
                            <p className="text-xs tracking-widest text-blue-300">
                                INVENTORY MANAGEMENT
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 space-y-6">
                        <div className="inline-flex rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-xs font-medium text-blue-300">
                            JOIN THE STOCKDEX PLATFORM
                        </div>

                        <h2 className="text-4xl font-bold leading-tight text-white">
                            Your inventory.
                            <span className="block text-blue-400">
                                Your control.
                            </span>
                        </h2>

                        <p className="max-w-sm leading-7 text-slate-400">
                            Create your account to manage products, inventory,
                            procurement and sales operations with StockDex.
                        </p>

                        <div className="flex items-start gap-3 rounded-xl border border-blue-400/20 bg-blue-400/5 p-4">
                            <ShieldCheck
                                size={22}
                                className="mt-0.5 shrink-0 text-blue-400"
                            />
                            <p className="text-sm leading-6 text-slate-300">
                                Your account requires administrator approval
                                before you can access the platform.
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 border-t border-white/10 pt-5">
                        <p className="text-xs text-slate-500">
                            © {new Date().getFullYear()} StockDex. All rights reserved.
                        </p>
                    </div>
                </div>

                {/* Registration form */}
                <div className="flex items-center justify-center p-7 sm:p-10">

                    <div className="w-full max-w-md">

                        {/* Mobile branding */}
                        <div className="mb-8 md:hidden">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-blue-600 p-2">
                                    <Boxes size={25} className="text-white" />
                                </div>

                                <h1 className="text-2xl font-bold text-white">
                                    StockDex
                                </h1>
                            </div>
                        </div>

                        {registrationSuccess ? (
                            /* Registration success */
                            <div className="py-8 text-center">

                                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                                    <CheckCircle2
                                        size={42}
                                        className="text-emerald-400"
                                    />
                                </div>

                                <p className="mb-3 text-sm font-medium uppercase tracking-widest text-emerald-400">
                                    Registration submitted
                                </p>

                                <h2 className="text-3xl font-bold text-white">
                                    Account created!
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-slate-400">
                                    Your registration request has been submitted
                                    successfully. An administrator must approve
                                    your account before you can sign in.
                                </p>

                                <div className="mt-7 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4 text-left">
                                    <div className="flex items-center gap-2 text-blue-300">
                                        <ShieldCheck size={20} />
                                        <span className="text-sm font-semibold">
                                            Awaiting Admin approval
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs leading-6 text-slate-400">
                                        You can sign in after your account has
                                        been approved by the StockDex administrator.
                                    </p>
                                </div>

                                <Link
                                    to="/login"
                                    className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                                >
                                    Go to Sign in
                                    <ArrowRight size={18} />
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="mb-7">
                                    <p className="mb-3 text-sm font-medium uppercase tracking-widest text-blue-400">
                                        Get started
                                    </p>

                                    <h2 className="text-3xl font-bold text-white">
                                        Create your account
                                    </h2>

                                    <p className="mt-3 text-sm leading-6 text-slate-400">
                                        Enter your details to request access to StockDex.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">

                                    {/* Full name */}
                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="mb-2 block text-sm font-medium text-slate-300"
                                        >
                                            Full name
                                        </label>

                                        <div className="relative">
                                            <User
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="name"
                                                name="name"
                                                type="text"
                                                autoComplete="name"
                                                placeholder="Enter your full name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                required
                                                minLength={2}
                                                maxLength={50}
                                                disabled={submitting}
                                                className="w-full rounded-xl border border-slate-700 bg-[#0B1220] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                                            />
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-sm font-medium text-slate-300"
                                        >
                                            Email address
                                        </label>

                                        <div className="relative">
                                            <Mail
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="email"
                                                name="email"
                                                type="email"
                                                autoComplete="email"
                                                placeholder="you@example.com"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                disabled={submitting}
                                                className="w-full rounded-xl border border-slate-700 bg-[#0B1220] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                                            />
                                        </div>
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label
                                            htmlFor="phone"
                                            className="mb-2 block text-sm font-medium text-slate-300"
                                        >
                                            Phone number
                                        </label>

                                        <div className="relative">
                                            <Phone
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="phone"
                                                name="phone"
                                                type="tel"
                                                autoComplete="tel"
                                                placeholder="e.g. 9876543210"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                required
                                                disabled={submitting}
                                                className="w-full rounded-xl border border-slate-700 bg-[#0B1220] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                                            />
                                        </div>
                                    </div>

                                    {/* Role */}
                                    <div>
                                        <label
                                            htmlFor="role"
                                            className="mb-2 block text-sm font-medium text-slate-300"
                                        >
                                            Account role
                                        </label>

                                        <select
                                            id="role"
                                            name="role"
                                            value={formData.role}
                                            onChange={handleChange}
                                            disabled={submitting}
                                            className="w-full rounded-xl border border-slate-700 bg-[#0B1220] px-4 py-3.5 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                                        >
                                            <option value="staff">Staff</option>
                                            <option value="manager">Manager</option>
                                        </select>

                                        <p className="mt-2 text-xs text-slate-500">
                                            Your selected role will be reviewed by an administrator.
                                        </p>
                                    </div>

                                    {/* Password */}
                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="mb-2 block text-sm font-medium text-slate-300"
                                        >
                                            Password
                                        </label>

                                        <div className="relative">
                                            <LockKeyhole
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="password"
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                placeholder="Minimum 8 characters"
                                                value={formData.password}
                                                onChange={handleChange}
                                                required
                                                minLength={8}
                                                maxLength={128}
                                                disabled={submitting}
                                                className="w-full rounded-xl border border-slate-700 bg-[#0B1220] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((previous) => !previous)}
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                disabled={submitting}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Confirm password */}
                                    <div>
                                        <label
                                            htmlFor="confirmPassword"
                                            className="mb-2 block text-sm font-medium text-slate-300"
                                        >
                                            Confirm password
                                        </label>

                                        <div className="relative">
                                            <LockKeyhole
                                                size={18}
                                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                            />

                                            <input
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                placeholder="Re-enter your password"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                required
                                                disabled={submitting}
                                                className="w-full rounded-xl border border-slate-700 bg-[#0B1220] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword((previous) => !previous)}
                                                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                                                disabled={submitting}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                                            >
                                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Error message */}
                                    {error && (
                                        <div
                                            role="alert"
                                            className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                                        >
                                            {error}
                                        </div>
                                    )}

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {submitting ? (
                                            <>
                                                <LoaderCircle size={18} className="animate-spin" />
                                                Submitting request...
                                            </>
                                        ) : (
                                            <>
                                                Create account
                                                <ArrowRight size={18} />
                                            </>
                                        )}
                                    </button>

                                </form>

                                <div className="mt-7 border-t border-slate-800 pt-6 text-center">
                                    <p className="text-sm text-slate-400">
                                        Already have an account?{' '}
                                        <Link
                                            to="/login"
                                            className="font-semibold text-blue-400 transition hover:text-blue-300"
                                        >
                                            Sign in
                                        </Link>
                                    </p>

                                    <p className="mt-4 text-xs leading-6 text-slate-500">
                                        Registration requires administrator approval.
                                    </p>
                                </div>
                            </>
                        )}

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Register


import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    Boxes,
    ArrowRight,
    LoaderCircle,
} from 'lucide-react'

import { useAuth } from '../../context/useAuth'

const Login = () => {
    const { login, isAuthenticated } = useAuth()

    const navigate = useNavigate()
    const location = useLocation()

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    })

    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    // Redirect already authenticated users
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

        if (!formData.email.trim() || !formData.password) {
            setError('Please enter your email and password.')
            return
        }

        try {
            setSubmitting(true)

            await login({
                email: formData.email.trim(),
                password: formData.password,
            })

            const destination = location.state?.from?.pathname || '/dashboard'

            navigate(destination, { replace: true })
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to log in. Please try again.'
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
                            ENTERPRISE INVENTORY PLATFORM
                        </div>

                        <h2 className="text-4xl font-bold leading-tight text-white">
                            Manage your
                            <span className="block text-blue-400">
                                inventory smarter.
                            </span>
                        </h2>

                        <p className="max-w-sm leading-7 text-slate-400">
                            Take control of your products, stock movements,
                            procurement and sales operations from one platform.
                        </p>
                    </div>

                    <div className="relative z-10 border-t border-white/10 pt-5">
                        <p className="text-xs text-slate-500">
                            © {new Date().getFullYear()} StockDex. All rights reserved.
                        </p>
                    </div>
                </div>

                {/* Login form */}
                <div className="flex items-center justify-center p-7 sm:p-12">

                    <div className="w-full max-w-md">

                        <div className="mb-9 md:hidden">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-blue-600 p-2">
                                    <Boxes size={25} className="text-white" />
                                </div>

                                <h1 className="text-2xl font-bold text-white">
                                    StockDex
                                </h1>
                            </div>
                        </div>

                        <div className="mb-8">
                            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-blue-400">
                                Welcome back
                            </p>

                            <h2 className="text-3xl font-bold text-white">
                                Sign in to StockDex
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-slate-400">
                                Enter your credentials to access your inventory workspace.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">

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
                                        autoComplete="username"
                                        placeholder="you@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        disabled={submitting}
                                        className="w-full rounded-xl border border-slate-700 bg-[#0B1220] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                                    />
                                </div>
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
                                        autoComplete="current-password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        disabled={submitting}
                                        className="w-full rounded-xl border border-slate-700 bg-[#0B1220] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((previous) => !previous)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        aria-pressed={showPassword}
                                        disabled={submitting}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign in
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>

                        </form>

                        <div className="mt-8 border-t border-slate-800 pt-6 text-center">
                            <p className="text-xs leading-6 text-slate-500">
                                Authorized personnel only.
                                <br />
                                Access is managed by your StockDex administrator.
                            </p>

                            <p className="mt-5 text-sm text-slate-400">
                                Don't have an account?{' '}
                                <Link
                                    to="/register"
                                    className="font-semibold text-blue-400 transition hover:text-blue-300"
                                >
                                    Register here
                                </Link>
                            </p>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login

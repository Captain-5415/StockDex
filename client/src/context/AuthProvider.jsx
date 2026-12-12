
import { useEffect, useState } from 'react'
import AuthContext from './AuthContext'
import authService from '../services/authService'

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // Restore an existing authenticated session
    useEffect(() => {
        const restoreSession = async () => {
            const token = sessionStorage.getItem('stockdex_token')

            if (!token) {
                setLoading(false)
                return
            }

            try {
                const response = await authService.getMe()
                setUser(response.user)
            } catch {
                sessionStorage.removeItem('stockdex_token')
                setUser(null)
            } finally {
                setLoading(false)
            }
        }

        restoreSession()
    }, [])

    // Login
    const login = async (credentials) => {
        const response = await authService.login(credentials)

        if (!response.success || !response.token || !response.user) {
            throw new Error(response.message || 'Login failed.')
        }

        sessionStorage.setItem('stockdex_token', response.token)
        setUser(response.user)

        return response
    }

    // Register
    const register = async (userData) => {
        const response = await authService.register(userData)

        if (!response.success) {
            throw new Error(response.message || 'Registration failed.')
        }

        // Registration does not log in the user.
        // Admin approval is required before login.

        return response
    }

    // Logout
    const logout = () => {
        sessionStorage.removeItem('stockdex_token')
        setUser(null)
    }

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

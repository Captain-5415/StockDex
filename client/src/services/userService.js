
import api from './api'

const userService = {
    // Get users with search, filters and pagination
    getUsers: async (params = {}) => {
        const response = await api.get('/users', { params })
        return response.data
    },

    // Get a single user
    getUserById: async (id) => {
        const response = await api.get(`/users/${id}`)
        return response.data
    },

    // Approve registration request
    approveUser: async (id) => {
        const response = await api.patch(`/users/${id}/approve`)
        return response.data
    },

    // Reject registration request
    rejectUser: async (id) => {
        const response = await api.patch(`/users/${id}/reject`)
        return response.data
    },

    // Update account status
    updateUserStatus: async (id, status) => {
        const response = await api.patch(`/users/${id}/status`, {
            status,
        })
        return response.data
    },

    // Permanently delete user
    deleteUser: async (id) => {
        const response = await api.delete(`/users/${id}`)
        return response.data
    },
}

export default userService

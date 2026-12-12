
import api from './api'

const vendorService = {
    // Get vendors with search, status and pagination
    getVendors: async (params = {}) => {
        const response = await api.get('/vendors', { params })
        return response.data
    },

    // Get a single vendor
    getVendorById: async (id) => {
        const response = await api.get(`/vendors/${id}`)
        return response.data
    },

    // Create vendor
    createVendor: async (vendorData) => {
        const response = await api.post('/vendors', vendorData)
        return response.data
    },

    // Update vendor
    updateVendor: async (id, vendorData) => {
        const response = await api.put(`/vendors/${id}`, vendorData)
        return response.data
    },

    // Delete vendor
    deleteVendor: async (id) => {
        const response = await api.delete(`/vendors/${id}`)
        return response.data
    },
}

export default vendorService

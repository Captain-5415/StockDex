
import api from './api'

const procurementService = {
    // Get purchase orders with search, status, vendor and pagination
    getPurchaseOrders: async (params = {}) => {
        const response = await api.get('/procurement', { params })
        return response.data
    },

    // Get a single purchase order
    getPurchaseOrderById: async (id) => {
        const response = await api.get(`/procurement/${id}`)
        return response.data
    },

    // Create purchase order
    createPurchaseOrder: async (orderData) => {
        const response = await api.post('/procurement', orderData)
        return response.data
    },

    // Update purchase order status
    updatePurchaseOrderStatus: async (id, status) => {
        const response = await api.patch(`/procurement/${id}/status`, {
            status,
        })
        return response.data
    },

    // Receive products against purchase order
    receivePurchaseOrder: async (id, items) => {
        const response = await api.post(`/procurement/${id}/receive`, {
            items,
        })
        return response.data
    },
}

export default procurementService

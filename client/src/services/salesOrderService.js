
import api from './api'

const salesOrderService = {
    // Get sales orders with search, status and pagination
    getSalesOrders: async (params = {}) => {
        const response = await api.get('/sales-orders', { params })
        return response.data
    },

    // Get a single sales order
    getSalesOrderById: async (id) => {
        const response = await api.get(`/sales-orders/${id}`)
        return response.data
    },

    // Create sales order
    createSalesOrder: async (orderData) => {
        const response = await api.post('/sales-orders', orderData)
        return response.data
    },

    // Confirm or cancel sales order
    updateSalesOrderStatus: async (id, status) => {
        const response = await api.patch(`/sales-orders/${id}/status`, {
            status,
        })
        return response.data
    },
}

export default salesOrderService

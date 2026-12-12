
import api from './api'

const inventoryService = {
    getInventory: async (params = {}) => {
        const response = await api.get('/inventory', { params })
        return response.data
    },

    getInventorySummary: async () => {
        const response = await api.get('/inventory/summary')
        return response.data
    },

    getLowStockProducts: async () => {
        const response = await api.get('/inventory/low-stock')
        return response.data
    },

    getInventoryByProduct: async (productId) => {
        const response = await api.get(`/inventory/product/${productId}`)
        return response.data
    },
}

export default inventoryService

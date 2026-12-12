
import api from './api'

const stockMovementService = {
    // Get movement history with filters and pagination
    getStockMovements: async (params = {}) => {
        const response = await api.get('/stock-movements', { params })
        return response.data
    },

    // Stock IN
    stockIn: async (movementData) => {
        const response = await api.post(
            '/stock-movements/stock-in',
            movementData
        )
        return response.data
    },

    // Stock OUT
    stockOut: async (movementData) => {
        const response = await api.post(
            '/stock-movements/stock-out',
            movementData
        )
        return response.data
    },

    // Stock adjustment
    adjustStock: async (movementData) => {
        const response = await api.post(
            '/stock-movements/adjustment',
            movementData
        )
        return response.data
    },

    // Product return
    returnStock: async (movementData) => {
        const response = await api.post(
            '/stock-movements/return',
            movementData
        )
        return response.data
    },

    // Record damaged stock
    recordDamagedStock: async (movementData) => {
        const response = await api.post(
            '/stock-movements/damaged',
            movementData
        )
        return response.data
    },
}

export default stockMovementService

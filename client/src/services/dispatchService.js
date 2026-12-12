
import api from './api'

const dispatchService = {
    // Get dispatches with search, status and pagination
    getDispatches: async (params = {}) => {
        const response = await api.get('/dispatch', { params })
        return response.data
    },

    // Get a single dispatch
    getDispatchById: async (id) => {
        const response = await api.get(`/dispatch/${id}`)
        return response.data
    },

    // Create dispatch
    createDispatch: async (dispatchData) => {
        const response = await api.post('/dispatch', dispatchData)
        return response.data
    },

    // Update dispatch delivery status
    updateDispatchStatus: async (id, status) => {
        const response = await api.patch(`/dispatch/${id}/status`, {
            status,
        })
        return response.data
    },
}

export default dispatchService


import api from './api'

const categoryService = {
    // Get categories with search, status and pagination
    getCategories: async (params = {}) => {
        const response = await api.get('/categories', { params })
        return response.data
    },

    // Get a single category
    getCategoryById: async (id) => {
        const response = await api.get(`/categories/${id}`)
        return response.data
    },

    // Create category
    createCategory: async (categoryData) => {
        const response = await api.post('/categories', categoryData)
        return response.data
    },

    // Update category
    updateCategory: async (id, categoryData) => {
        const response = await api.put(`/categories/${id}`, categoryData)
        return response.data
    },

    // Delete category
    deleteCategory: async (id) => {
        const response = await api.delete(`/categories/${id}`)
        return response.data
    },
}

export default categoryService


import api from './api'

const productService = {
    // Get products with search, filters and pagination
    getProducts: async (params = {}) => {
        const response = await api.get('/products', { params })
        return response.data
    },

    // Get a single product
    getProductById: async (id) => {
        const response = await api.get(`/products/${id}`)
        return response.data
    },

    // Create product
    createProduct: async (productData) => {
        const response = await api.post('/products', productData)
        return response.data
    },

    // Update product
    updateProduct: async (id, productData) => {
        const response = await api.put(`/products/${id}`, productData)
        return response.data
    },

    // Delete product
    deleteProduct: async (id) => {
        const response = await api.delete(`/products/${id}`)
        return response.data
    },
}

export default productService

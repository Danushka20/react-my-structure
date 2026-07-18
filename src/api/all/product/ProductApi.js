import { createBaseApi } from '@/api/base/baseApi'

/**
 * Product HTTP API — GET/POST /products, GET/PUT/DELETE /products/:id
 */
const ProductApi = createBaseApi('/products')

export default ProductApi

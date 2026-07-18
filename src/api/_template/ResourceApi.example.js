/**
 * Prefer the real Product API as the template:
 *   api/base/baseApi.js
 *   api/all/product/ProductApi.js
 */
import { createBaseApi } from '@/api/base/baseApi'

const ResourceApi = createBaseApi('/items')

export default ResourceApi

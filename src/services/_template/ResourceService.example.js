/**
 * Prefer the real Product service as the template:
 *   interfaces/product/Product.js
 *   services/base/BaseServiceInterface.js
 *   services/all/product/ProductServiceInterface.js
 *   services/all/product/ProductService.js
 */
import BaseService from '@/services/base/BaseService'

/**
 * @implements {import('@/services/base/BaseServiceInterface').BaseServiceInterface}
 */
class ResourceService extends BaseService {
  constructor() {
    super('/items')
  }
}

export default new ResourceService()

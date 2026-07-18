import BaseService from '@/services/base/BaseService'
import ProductApi from '@/api/all/product/ProductApi'

/**
 * Product CRUD service — implements ProductServiceInterface.
 * Uses ProductApi for HTTP calls.
 *
 * @implements {import('./ProductServiceInterface').ProductServiceInterface}
 */
class ProductService extends BaseService {
  constructor() {
    super('/products', ProductApi)
  }
}

export default new ProductService()

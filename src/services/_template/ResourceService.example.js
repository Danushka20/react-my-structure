import BaseService from '@/services/base/BaseService'

/**
 * Example: copy this file to services/all/product/ProductService.js
 * and change the resource path.
 */
class ResourceService extends BaseService {
  constructor() {
    super('/items')
  }
}

export default new ResourceService()

import { createBaseApi } from '@/api/base/baseApi'

/**
 * Shared CRUD service — mirrors BaseRepository on the backend.
 *
 * @implements {import('./BaseServiceInterface').BaseServiceInterface}
 */
class BaseService {
  /**
   * @param {string} resource  API path, e.g. '/items'
   * @param {ReturnType<typeof createBaseApi>} [apiLayer]
   */
  constructor(resource, apiLayer) {
    this.resource = resource
    Object.assign(this, apiLayer ?? createBaseApi(resource))
  }
}

export default BaseService

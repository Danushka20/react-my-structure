import { createBaseApi } from '@/api/base/baseApi'

/**
 * Shared CRUD service — mirrors BaseRepository on the backend.
 * Uses api/ layer for HTTP calls.
 *
 * @implements {import('./BaseServiceInterface').BaseServiceInterface}
 */
class BaseService {
  /**
   * @param {string} resource  API path, e.g. '/items'
   */
  constructor(resource) {
    this.resource = resource
    Object.assign(this, createBaseApi(resource))
  }
}

export default BaseService

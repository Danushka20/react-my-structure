import api from '@/libs/axios'

/**
 * Shared CRUD API helpers — HTTP calls only.
 * @param {string} resource  e.g. '/items'
 */
export function createBaseApi(resource) {
  return {
    all() {
      return api.get(resource)
    },

    paginate(perPage = 15, page = 1) {
      return api.get(resource, {
        params: { per_page: perPage, page },
      })
    },

    find(id) {
      return api.get(`${resource}/${id}`)
    },

    create(data) {
      return api.post(resource, data)
    },

    update(id, data) {
      return api.put(`${resource}/${id}`, data)
    },

    delete(id) {
      return api.delete(`${resource}/${id}`)
    },
  }
}

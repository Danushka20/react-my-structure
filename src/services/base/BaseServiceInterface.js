/**
 * Base service contract — mirrors EloquentRepositoryInterface on the backend.
 *
 * Every resource service should support these methods:
 * - all()
 * - paginate(perPage, page)
 * - find(id)
 * - create(data)
 * - update(id, data)
 * - delete(id)
 *
 * @typedef {Object} BaseServiceInterface
 * @property {() => Promise<import('axios').AxiosResponse>} all
 * @property {(perPage?: number, page?: number) => Promise<import('axios').AxiosResponse>} paginate
 * @property {(id: string|number) => Promise<import('axios').AxiosResponse>} find
 * @property {(data: Object) => Promise<import('axios').AxiosResponse>} create
 * @property {(id: string|number, data: Object) => Promise<import('axios').AxiosResponse>} update
 * @property {(id: string|number) => Promise<import('axios').AxiosResponse>} delete
 */

export {}

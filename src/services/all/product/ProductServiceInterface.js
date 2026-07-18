/**
 * Product service contract — extends BaseServiceInterface.
 *
 * @typedef {import('@/services/base/BaseServiceInterface').BaseServiceInterface & {
 *   all: () => Promise<import('axios').AxiosResponse>,
 *   paginate: (perPage?: number, page?: number) => Promise<import('axios').AxiosResponse>,
 *   find: (id: string|number) => Promise<import('axios').AxiosResponse>,
 *   create: (data: Object) => Promise<import('axios').AxiosResponse>,
 *   update: (id: string|number, data: Object) => Promise<import('axios').AxiosResponse>,
 *   delete: (id: string|number) => Promise<import('axios').AxiosResponse>,
 * }} ProductServiceInterface
 */

export {}

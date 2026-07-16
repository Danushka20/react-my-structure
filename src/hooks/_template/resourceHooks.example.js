/**
 * Example: copy to hooks/product/productHooks.js
 *
 * import { useNavigate } from 'react-router-dom'
 * import { toast } from 'sonner'
 * import ProductService from '@/services/all/product/ProductService'
 * import { createResourceHooks } from '@/hooks/base/commonHooks'
 *
 * export const {
 *   useList: useProducts,
 *   useItem: useProduct,
 *   useForm: useProductForm,
 * } = createResourceHooks(ProductService, {
 *   resourceName: 'Product',
 *   listPath: '/products',
 *   useNavigate,
 *   notify: { success: toast.success, error: toast.error },
 * })
 */

export {}

import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import ProductService from '@/services/all/product/ProductService'
import { createResourceHooks } from '@/hooks/base/commonHooks'

export const {
  useList: useProducts,
  useItem: useProduct,
  useForm: useProductForm,
} = createResourceHooks(ProductService, {
  resourceName: 'Product',
  listPath: '/products',
  useNavigate,
  notify: { success: toast.success, error: toast.error },
  searchKeys: ['name', 'description'],
  enablePagination: true,
  pageSize: 10,
  mapToForm: (data) => ({
    name: data?.name ?? '',
    description: data?.description ?? '',
    price: data?.price != null ? String(data.price) : '',
  }),
})

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from '@/pages/HomePage'
import ProductListPage from '@/pages/products/ProductListPage'
import ProductFormPage from '@/pages/products/ProductFormPage'
import ProductViewPage from '@/pages/products/ProductViewPage'

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/new" element={<ProductFormPage />} />
        <Route path="/products/:id" element={<ProductViewPage />} />
        <Route path="/products/:id/edit" element={<ProductFormPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  )
}

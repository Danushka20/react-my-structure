import { Toaster } from 'sonner'
import AppRoutes from '@/route'

export default function App() {
  return (
    <>
      <AppRoutes />
      <Toaster richColors position="top-right" />
    </>
  )
}

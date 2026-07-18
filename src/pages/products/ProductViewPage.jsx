import { Link, useParams } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import AppLayout from '@/components/layout/AppLayout'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import EmptyState from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useProduct } from '@/hooks/product/productHooks'

export default function ProductViewPage() {
  const { id } = useParams()
  const { item, loading, deleting, deleteOpen, setDeleteOpen, confirmDelete } =
    useProduct(id)

  if (loading) {
    return (
      <AppLayout>
        <LoadingSpinner label="Loading product..." />
      </AppLayout>
    )
  }

  if (!item) {
    return (
      <AppLayout>
        <EmptyState
          title="Product not found"
          description="It may have been deleted."
          action={
            <Button asChild>
              <Link to="/products">Back to products</Link>
            </Button>
          }
        />
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{item.name}</h1>
          <p className="text-sm text-muted-foreground">Product details</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to={`/products/${item.id}/edit`}>
              <Pencil className="size-4" />
              Edit
            </Link>
          </Button>
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="size-4" />
            Delete
          </Button>
        </div>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>{item.name}</CardTitle>
          <CardDescription>ID: {item.id}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <p className="text-muted-foreground">Price</p>
            <p className="font-medium">
              {item.price != null ? `$${Number(item.price).toFixed(2)}` : '—'}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Description</p>
            <p className="font-medium whitespace-pre-wrap">
              {item.description || '—'}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4">
        <Button variant="ghost" asChild>
          <Link to="/products">← Back to list</Link>
        </Button>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete product?</DialogTitle>
            <DialogDescription>
              This will permanently delete{' '}
              <span className="font-medium text-foreground">{item.name}</span>.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={deleting} onClick={confirmDelete}>
              {deleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}

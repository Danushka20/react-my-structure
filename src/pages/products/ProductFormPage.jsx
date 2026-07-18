import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useProductForm } from '@/hooks/product/productHooks'

const emptyForm = {
  name: '',
  description: '',
  price: '',
}

export default function ProductFormPage() {
  const { id } = useParams()
  const { isEdit, initialValues, loading, submitting, submit, cancel } =
    useProductForm(id)

  const [values, setValues] = useState(emptyForm)

  useEffect(() => {
    if (initialValues) setValues(initialValues)
  }, [initialValues])

  function setField(key, value) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await submit({
      name: values.name.trim(),
      description: values.description.trim() || null,
      price: values.price === '' ? null : Number(values.price),
    })
  }

  if (loading) {
    return (
      <AppLayout>
        <LoadingSpinner label="Loading product..." />
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          {isEdit ? 'Edit product' : 'New product'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isEdit ? 'Update product details.' : 'Create a new product.'}
        </p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Product details</CardTitle>
          <CardDescription>Name is required. Price is optional.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                required
                value={values.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="Product name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={values.price}
                onChange={(e) => setField('price', e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={values.description}
                onChange={(e) => setField('description', e.target.value)}
                placeholder="Optional description"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button type="submit" disabled={submitting || !values.name.trim()}>
                {submitting ? 'Saving...' : isEdit ? 'Update' : 'Create'}
              </Button>
              <Button type="button" variant="outline" onClick={cancel}>
                Cancel
              </Button>
              <Button type="button" variant="ghost" asChild>
                <Link to="/products">Back to list</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppLayout>
  )
}

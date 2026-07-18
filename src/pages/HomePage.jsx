import { Link } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useDarkMode } from '@/hooks/base/commonHooks'

const stack = [
  'React 19 + Vite',
  'React Router DOM',
  'Axios (configured)',
  'Tailwind CSS v4',
  'shadcn/ui components',
  'Sonner toasts',
  '60+ common hooks',
  'Product CRUD template',
]

export default function HomePage() {
  const { isDark, toggle } = useDarkMode()

  return (
    <AppLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">React Frontend Starter</h1>
          <p className="text-sm text-muted-foreground">
            Clone → npm install → npm run dev. Everything is pre-wired.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link to="/products">Open Products CRUD</Link>
          </Button>
          <Button variant="outline" onClick={toggle}>
            {isDark ? 'Light mode' : 'Dark mode'}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Included out of the box</CardTitle>
          <CardDescription>
            Laravel API ready. Products CRUD is wired as a copy-paste template.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 sm:grid-cols-2">
            {stack.map((item) => (
              <li key={item} className="rounded-md border px-3 py-2 text-sm">
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </AppLayout>
  )
}

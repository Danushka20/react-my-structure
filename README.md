# React Frontend Starter

Production-ready React starter with **Vite**, **React Router**, **Axios**, **Tailwind CSS v4**, **shadcn/ui**, and **60+ common hooks**.

Clone → `npm install` → `npm run dev`. No extra setup for shadcn — UI components are already included.

## Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/react-frontend-starter.git
cd react-frontend-starter
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## What's Included

| Package | Purpose |
|---------|---------|
| React 19 | UI library |
| Vite | Build tool |
| React Router DOM | Routing |
| Axios | API calls (pre-configured) |
| Tailwind CSS v4 | Styling |
| shadcn/ui | Button, Input, Card, Dialog, Table... |
| Sonner | Toast notifications |
| Lucide React | Icons |
| commonHooks.js | 60+ reusable hooks + CRUD factory |

## Folder Structure

```
src/
├── api/base/           # HTTP helpers (createBaseApi)
├── components/
│   ├── common/         # LoadingSpinner, EmptyState
│   ├── layout/         # AppLayout
│   └── ui/             # shadcn components
├── hooks/
│   ├── base/           # commonHooks.js (all hooks)
│   └── _template/      # copy when adding resource
├── libs/               # axios instance
├── pages/              # route pages
├── route/              # React Router config
├── services/
│   ├── base/           # BaseService
│   └── _template/      # copy when adding resource
└── utils/              # cn() helper
```

## Environment

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Add a New Resource (e.g. Products)

1. **Service** — `src/services/all/product/ProductService.js`
   ```js
   import BaseService from '@/services/base/BaseService'
   class ProductService extends BaseService {
     constructor() { super('/products') }
   }
   export default new ProductService()
   ```

2. **Hooks** — `src/hooks/product/productHooks.js`
   ```js
   import { useNavigate } from 'react-router-dom'
   import { toast } from 'sonner'
   import ProductService from '@/services/all/product/ProductService'
   import { createResourceHooks } from '@/hooks/base/commonHooks'

   export const { useList: useProducts, useItem: useProduct, useForm: useProductForm } =
     createResourceHooks(ProductService, {
       resourceName: 'Product',
       listPath: '/products',
       useNavigate,
       notify: { success: toast.success, error: toast.error },
     })
   ```

3. **Pages** — `src/pages/products/` (List, Form, View)

4. **Routes** — add to `src/route/index.jsx`

See `src/hooks/_template/` and `src/services/_template/` for examples.

## Add More shadcn Components

shadcn is pre-configured (`components.json`). Add new components:

```bash
npx shadcn@latest add dropdown-menu
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint check |
| `npm run preview` | Preview production build |

## Laravel Backend

Works with Laravel API out of the box. Backend should expose:

- `GET /api/items` — list
- `GET /api/items/:id` — show
- `POST /api/items` — create
- `PUT /api/items/:id` — update
- `DELETE /api/items/:id` — delete

## License

MIT

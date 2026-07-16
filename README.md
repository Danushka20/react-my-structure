# React Frontend Starter

## What's Included

| Package | Version | Purpose |
|---------|---------|---------|
| React | 19 | UI library |
| Vite | 8 | Build tool |
| React Router DOM | 7 | Client-side routing |
| Axios | 1.x | HTTP client (pre-configured) |
| Tailwind CSS | 4 | Utility-first CSS |
| shadcn/ui | new-york | UI components (pre-installed) |
| Sonner | 2.x | Toast notifications |
| Lucide React | 1.x | Icons |
| commonHooks.js | — | 60+ reusable hooks + CRUD factory |

### Pre-installed shadcn Components

`button` · `input` · `label` · `card` · `dialog` · `table` · `badge` · `separator` · `textarea`

---

## Folder Structure

```
react-frontend-starter/
├── public/
│   └── favicon.svg
├── src/
│   ├── api/
│   │   └── base/
│   │       └── baseApi.js          # createBaseApi() — CRUD HTTP calls
│   ├── components/
│   │   ├── common/
│   │   │   ├── EmptyState.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── layout/
│   │   │   └── AppLayout.jsx       # Header + nav shell
│   │   └── ui/                     # shadcn components
│   ├── hooks/
│   │   ├── base/
│   │   │   └── commonHooks.js      # ALL hooks — single file
│   │   └── _template/
│   │       └── resourceHooks.example.js
│   ├── libs/
│   │   └── axios.js                # Axios instance + auth token
│   ├── pages/
│   │   └── HomePage.jsx
│   ├── route/
│   │   └── index.jsx               # React Router routes
│   ├── services/
│   │   ├── base/
│   │   │   ├── BaseService.js
│   │   │   └── BaseServiceInterface.js
│   │   └── _template/
│   │       └── ResourceService.example.js
│   ├── utils/
│   │   ├── cn.js                   # Tailwind class merge
│   │   └── index.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                   # Tailwind + shadcn theme
├── .env.example
├── components.json                 # shadcn config
├── eslint.config.js
├── jsconfig.json                   # @ path alias
├── package.json
├── vite.config.js
└── README.md
```

---

## Environment

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Axios reads this automatically from `src/libs/axios.js`.

---

## Architecture

```
Pages  →  Feature Hooks  →  Services  →  API  →  Axios  →  Laravel
```

| Layer | Location | Role |
|-------|----------|------|
| Pages | `src/pages/` | UI screens |
| Feature hooks | `src/hooks/product/` | Wire service + config |
| Base hooks | `src/hooks/base/commonHooks.js` | Reusable logic |
| Services | `src/services/` | Business layer |
| API | `src/api/` | HTTP calls only |
| Axios | `src/libs/axios.js` | Base URL, token, interceptors |

---

## commonHooks.js — All Hooks

Single file: `src/hooks/base/commonHooks.js` — copy to any React project.

### State & Utility

| Hook | Use case |
|------|----------|
| `useToggle` | Boolean on/off |
| `useBoolean` | Boolean as object |
| `useDisclosure` | Modal / drawer open-close |
| `usePrevious` | Track previous value |
| `useMounted` | Check if component mounted |
| `useMountedState` | Mounted as boolean |
| `useUpdateEffect` | useEffect skip first render |
| `useUnmount` | Cleanup on destroy |
| `useCounter` | Increment / decrement |
| `useStep` | Multi-step wizard |
| `useArray` | Array with push/remove/update |
| `useSet` | Set data structure |
| `useMap` | Map key-value pairs |

### Timing

| Hook | Use case |
|------|----------|
| `useDebounce` | Search input delay |
| `useThrottle` | Limit update frequency |
| `useTimeout` | Delayed action |
| `useInterval` | Repeating timer |

### Storage

| Hook | Use case |
|------|----------|
| `useLocalStorage` | Persist in browser |
| `useSessionStorage` | Tab-scoped storage |

### Browser

| Hook | Use case |
|------|----------|
| `useMediaQuery` | Responsive breakpoints |
| `useWindowSize` | Window dimensions |
| `useOnlineStatus` | Internet on/off |
| `useNetwork` | Connection speed info |
| `useDocumentTitle` | Tab title |
| `useDocumentVisibility` | Tab active/hidden |
| `useClipboard` / `useCopy` | Copy text |
| `useDarkMode` | Dark/light theme |
| `useTheme` | Multi-theme cycle |
| `useOrientation` | Portrait/landscape |
| `useFullscreen` | Fullscreen API |
| `useIdle` | User inactive detect |
| `useGeolocation` | GPS location |

### Mouse & Keyboard

| Hook | Use case |
|------|----------|
| `useClickOutside` | Close dropdown on outside click |
| `useHover` | Hover state |
| `useMousePosition` | Cursor x/y |
| `useLongPress` | Hold gesture |
| `useDoubleClick` | Double click |
| `useKeyPress` | Single key listen |
| `useHotkeys` | Keyboard shortcuts (Ctrl+S) |
| `useEventListener` | Generic DOM events |

### Scroll

| Hook | Use case |
|------|----------|
| `useScrollPosition` | Page scroll x/y |
| `useScrollLock` | Lock body scroll (modal) |
| `useResizeObserver` | Element size |
| `useElementSize` | Alias for resize observer |
| `useIntersectionObserver` | Lazy load / visibility |
| `useInfiniteScroll` | Load more on scroll |

### API

| Hook | Use case |
|------|----------|
| `useFetch` | Native fetch |
| `useAxios` | Axios instance call |
| `useAsync` | Manual async function |
| `useRetry` | Auto retry on failure |
| `useCache` | In-memory cache |
| `useSWR` | Stale-while-revalidate |
| `usePolling` | Interval API refresh |
| `useWebSocket` | Real-time connection |

### Data & Forms

| Hook | Use case |
|------|----------|
| `usePagination` | Page numbers, next/prev |
| `useSearch` | Filter array + debounce |
| `useForm` | Form state + validation |
| `useValidation` | Validation rules |
| `useFieldArray` | Dynamic form fields |

### Auth

| Hook | Use case |
|------|----------|
| `useAuth` | Login, logout, token, user |
| `usePermission` | Role / permission check |

### Utils

| Hook | Use case |
|------|----------|
| `useLogger` | Dev console logging |

### CRUD Factory

| Export | Use case |
|--------|----------|
| `createResourceHooks` | Auto-generate useList, useItem, useForm |

---

## Hook Usage Examples

```js
import {
  useToggle,
  useDebounce,
  useDarkMode,
  useDisclosure,
  useSearch,
} from '@/hooks/base/commonHooks'

// Toggle
const [open, { toggle }] = useToggle()

// Search with debounce
const [q, setQ] = useState('')
const debounced = useDebounce(q, 300)

// Dark mode
const { isDark, toggle: toggleTheme } = useDarkMode()

// Modal
const { isOpen, open, close } = useDisclosure()

// Filter list
const { query, setQuery, results } = useSearch(items, {
  keys: ['name', 'email'],
})
```

---

## Add a New Resource (e.g. Products)

### Step 1 — Service

`src/services/all/product/ProductService.js`

```js
import BaseService from '@/services/base/BaseService'

class ProductService extends BaseService {
  constructor() {
    super('/products')
  }
}

export default new ProductService()
```

### Step 2 — Hooks

`src/hooks/product/productHooks.js`

```js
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
  searchKeys: ['name'],
  enablePagination: true,
  enableOptimistic: true,
})
```

### Step 3 — Pages

```
src/pages/products/
├── ProductListPage.jsx
├── ProductFormPage.jsx
└── ProductViewPage.jsx
```

### Step 4 — Routes

`src/route/index.jsx`

```js
import ProductListPage from '@/pages/products/ProductListPage'
// ...

<Route path="/products" element={<ProductListPage />} />
<Route path="/products/new" element={<ProductFormPage />} />
<Route path="/products/:id" element={<ProductViewPage />} />
<Route path="/products/:id/edit" element={<ProductFormPage />} />
```

### Step 5 — Use in Page

```js
import { useProducts } from '@/hooks/product/productHooks'

export default function ProductListPage() {
  const { items, loading, openDelete, confirmDelete } = useProducts()
  // ...
}
```

See `src/hooks/_template/` and `src/services/_template/` for starter examples.

---

## createResourceHooks Config

| Option | Default | Description |
|--------|---------|-------------|
| `resourceName` | `'Item'` | Display name |
| `listPath` | `'/'` | Redirect after save/delete |
| `useNavigate` | — | React Router navigate hook |
| `notify` | — | `{ success, error }` toast fns |
| `searchKeys` | `[]` | Fields to search |
| `enablePagination` | `false` | Client-side pagination |
| `pageSize` | `10` | Items per page |
| `enableOptimistic` | `false` | Instant UI update |
| `cacheTtl` | `0` | Cache milliseconds |
| `retryCount` | `0` | Retry on load failure |

### useList() returns

```js
{
  items, loading, deleting, selected, deleteOpen,
  openDelete, confirmDelete, reload,
  // upgraded:
  searchQuery, setSearchQuery, sort, setSort,
  filters, setFilters, refresh, pagination,
  selectedIds, bulkDelete, bulkUpdate,
}
```

---

## Add More shadcn Components

Already configured in `components.json`:

```bash
npx shadcn@latest add dropdown-menu
npx shadcn@latest add select
npx shadcn@latest add sheet
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (port 5173) |
| `npm run build` | Production build → `dist/` |
| `npm run lint` | ESLint check (0 errors) |
| `npm run preview` | Preview production build |

---

## Laravel Backend

API should expose standard REST endpoints:

| Method | Endpoint | Action |
|--------|----------|--------|
| GET | `/api/products` | List all |
| GET | `/api/products/:id` | Show one |
| POST | `/api/products` | Create |
| PUT | `/api/products/:id` | Update |
| DELETE | `/api/products/:id` | Delete |

Enable CORS in Laravel `config/cors.php` for `http://localhost:5173`.

---

## Push to GitHub

```bash
cd react-frontend-starter
git init
git add .
git commit -m "Initial commit: React frontend starter"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/react-frontend-starter.git
git push -u origin main
```

---

## Use in Another Project

Copy **only** `src/hooks/base/commonHooks.js` to any React 18+ project:

```js
import { useToggle, useDebounce, createResourceHooks } from './hooks/commonHooks'
```

No extra packages needed for generic hooks. For `useAxios`, pass your axios instance. For `createResourceHooks`, wire your service.

---

## What You Can Build

- Admin panels (products, users, orders)
- CRUD apps with Laravel API
- Dashboards with dark mode
- Forms with validation
- Search + pagination lists
- Real-time apps (WebSocket hook)
- Auth apps (`useAuth` + `usePermission`)

---

## License

MIT

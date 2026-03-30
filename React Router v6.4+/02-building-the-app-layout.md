# Building the App Layout

## Overview

Learn to create layout components that work with React Router's nested routing. Master the `Outlet` component and global navigation patterns.

What it solves:

- Shared UI across multiple pages
- Consistent navigation and layout
- Loading states during navigation
- Cart overviews and global components
- Responsive design with routing

Who it's for:

- React developers building multi-page applications
- Teams implementing consistent UI patterns
- Designers wanting unified app structure
- Anyone learning layout components with routing

Main Goal:

- Create a layout component that integrates with React Router

---

## 1. What is a Layout Component?

Layout components provide shared UI for multiple routes:

```javascript
// src/ui/AppLayout.jsx

import Header from "./Header";
import CartOverview from "../features/cart/CartOverview";
import { Outlet, useNavigation } from "react-router-dom";
import Loader from "./Loader";

function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  return (
    <div className='grid h-screen grid-rows-[auto_1fr_auto]'>
      {isLoading && <Loader />}
      <Header />

      <div className='no-scrollbar overflow-scroll'>
        <main className='mx-auto max-w-3xl'>
          <Outlet />
        </main>
      </div>

      <CartOverview />
    </div>
  );
}

export default AppLayout;
```

**Layout structure:**

```
AppLayout
├── Header (navigation, logo)
├── Main Content (Outlet - renders child routes)
└── CartOverview (global cart summary)
```

---

## 2. The Outlet Component

`Outlet` renders the matched child route:

```javascript
import { Outlet } from "react-router-dom";

function AppLayout() {
  return (
    <div>
      <Header />
      <main>
        <Outlet /> {/* ← Child routes render here */}
      </main>
      <Footer />
    </div>
  );
}
```

**How it works:**

- Parent route has `element: <AppLayout />`
- Child routes render inside `<Outlet />`
- Each child replaces the previous content
- Layout stays consistent across navigation

---

## 3. Layout Route Configuration

Set up routes with layout:

```javascript
// src/App.jsx

const router = createBrowserRouter([
  {
    element: <AppLayout />, // ← Layout component
    errorElement: <Error />, // ← Error boundary for all children
    children: [
      { path: "/", element: <Home /> },
      { path: "/menu", element: <Menu />, loader: menuLoader },
      { path: "/cart", element: <Cart /> },
      // ... more routes
    ],
  },
]);
```

**Route hierarchy:**

```
AppLayout (parent)
├── Home (/)
├── Menu (/menu)
├── Cart (/cart)
└── Order (/order/:id)
```

---

## 4. Global Loading States

Use `useNavigation` for loading indicators:

```javascript
import { useNavigation } from "react-router-dom";

function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  return (
    <div>
      {isLoading && <Loader />} {/* ← Show during navigation */}
      <Header />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
```

**Navigation states:**

- `"idle"` - No navigation happening
- `"loading"` - Navigation in progress (shows loader)
- `"submitting"` - Form submission in progress

---

## 5. Responsive Layout with CSS Grid

Create responsive layouts using CSS Grid:

```css
/* src/index.css */

.app-layout {
  display: grid;
  height: 100vh;
  grid-template-rows: auto 1fr auto; /* Header, content, footer */
}

.main-content {
  overflow-y: scroll; /* Scrollable content area */
  padding: 2rem;
}

@media (max-width: 768px) {
  .main-content {
    padding: 1rem;
  }
}
```

**Grid areas:**

- Header: Navigation and branding
- Main: Scrollable content area with `<Outlet />`
- Footer: Cart overview or footer content

---

## 6. Common Layout Patterns

**Basic layout:**

```javascript
function AppLayout() {
  return (
    <div>
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}
```

**Layout with sidebar:**

```javascript
function AppLayout() {
  return (
    <div className='flex'>
      <Sidebar />
      <main className='flex-1'>
        <Outlet />
      </main>
    </div>
  );
}
```

**Layout with loading:**

```javascript
function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  return (
    <div>
      <Header />
      {isLoading && <Loader />}
      <Outlet />
    </div>
  );
}
```

---

## 7. Integrating Global Components

Add cart overview to layout:

```javascript
// src/ui/AppLayout.jsx

import CartOverview from "../features/cart/CartOverview";

function AppLayout() {
  return (
    <div className='grid h-screen grid-rows-[auto_1fr_auto]'>
      <Header />
      <main>
        <Outlet />
      </main>
      <CartOverview /> {/* ← Global cart component */}
    </div>
  );
}
```

**Global components:**

- Navigation headers
- Cart summaries
- User menus
- Breadcrumbs
- Global search

---

## 8. Layout Best Practices

- Keep layouts simple and reusable
- Use CSS Grid or Flexbox for responsive design
- Always include loading states
- Add error boundaries at layout level
- Test layout with different screen sizes
- Avoid complex logic in layout components

---

## 9. Advanced Layout Patterns

**Conditional layouts:**

```javascript
function AppLayout() {
  const { pathname } = useLocation();

  return (
    <div>
      <Header />
      {pathname === "/checkout" ? (
        <CheckoutLayout>
          <Outlet />
        </CheckoutLayout>
      ) : (
        <MainLayout>
          <Outlet />
        </MainLayout>
      )}
    </div>
  );
}
```

**Nested layouts:**

```javascript
// Parent layout
{
  element: <AppLayout />,
  children: [
    {
      path: "/dashboard",
      element: <DashboardLayout />,  // Nested layout
      children: [
        { path: "/dashboard/users", element: <Users /> },
        { path: "/dashboard/settings", element: <Settings /> },
      ],
    },
  ],
}
```

Layout components provide the foundation for consistent, maintainable React Router applications with shared UI and navigation patterns.

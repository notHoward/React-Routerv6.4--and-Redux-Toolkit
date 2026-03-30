# Displaying a Loading Indicator

## Overview

Learn to show loading states during navigation and data fetching. Master the `useNavigation` hook for responsive user feedback.

What it solves:

- Show feedback during slow operations
- Improve perceived performance
- Prevent user confusion during navigation
- Handle different loading states
- Create better user experience

Who it's for:

- React developers building responsive UIs
- Teams implementing loading states
- UX designers wanting better feedback
- Anyone learning navigation state management

Main Goal:

- Display loading indicators during React Router navigation

---

## 1. What is useNavigation?

`useNavigation` provides navigation state:

```javascript
// src/ui/AppLayout.jsx

import { useNavigation } from "react-router-dom";

function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  return (
    <div>
      {isLoading && <Loader />} {/* ← Show loader during navigation */}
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
- `"loading"` - Navigation to new route (shows loader)
- `"submitting"` - Form submission in progress

---

## 2. Creating a Loader Component

Build a reusable loading indicator:

```javascript
// src/ui/Loader.jsx

function Loader() {
  return (
    <div className='absolute inset-0 z-50 flex items-center justify-center bg-slate-200/20 backdrop-blur-sm'>
      <div className='loader'></div>
    </div>
  );
}

export default Loader;
```

**CSS for spinner:**

```css
/* src/index.css */

.loader {
  width: 48px;
  height: 48px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
```

**Loader features:**

- Full-screen overlay
- Backdrop blur effect
- Centered spinner
- High z-index to appear on top

---

## 3. Integration with App Layout

Add loader to layout component:

```javascript
// src/ui/AppLayout.jsx

import { Outlet, useNavigation } from "react-router-dom";
import Loader from "./Loader";

function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  return (
    <div className='grid h-screen grid-rows-[auto_1fr_auto]'>
      {isLoading && <Loader />} {/* ← Global loading indicator */}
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
```

**When loader shows:**

- Navigating between routes
- Loader functions executing
- Form actions processing

---

## 4. Different Loading States

Handle various navigation states:

```javascript
function AppLayout() {
  const navigation = useNavigation();

  return (
    <div>
      {/* Loading during navigation */}
      {navigation.state === "loading" && <Loader />}

      {/* Loading during form submission */}
      {navigation.state === "submitting" && (
        <div className='submitting-indicator'>Submitting order...</div>
      )}

      <Header />
      <Outlet />
    </div>
  );
}
```

**State-specific indicators:**

- `loading` - Route navigation
- `submitting` - Form submission
- `idle` - No loading

---

## 5. Conditional Loading

Show loader only for certain routes:

```javascript
function AppLayout() {
  const navigation = useNavigation();
  const { pathname } = useLocation();

  const showLoader =
    navigation.state === "loading" && !pathname.startsWith("/fast"); // Don't show on fast routes

  return (
    <div>
      {showLoader && <Loader />}
      <Outlet />
    </div>
  );
}
```

**Use cases:**

- Skip loader on fast routes
- Different loaders for different sections
- Conditional loading based on user preferences

---

## 6. Component-Level Loading

Use navigation state in individual components:

```javascript
// src/features/order/Order.jsx

import { useNavigation } from "react-router-dom";

function Order() {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <div>
      <h2>Order Details</h2>

      <button disabled={isSubmitting}>
        {isSubmitting ? "Updating..." : "Update Order"}
      </button>
    </div>
  );
}
```

**Component loading patterns:**

- Disable buttons during submission
- Show inline loading text
- Change button appearance

---

## 7. Advanced Loading Patterns

**Progress indicators:**

```javascript
function Loader() {
  return (
    <div className='loading-overlay'>
      <div className='progress-bar'>
        <div className='progress-fill' />
      </div>
      <p>Loading...</p>
    </div>
  );
}
```

**Skeleton loading:**

```javascript
function MenuSkeleton() {
  return (
    <div className='animate-pulse'>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className='skeleton-item'>
          <div className='skeleton-image' />
          <div className='skeleton-text' />
        </div>
      ))}
    </div>
  );
}
```

**Multiple loaders:**

```javascript
function App() {
  const navigation = useNavigation();

  return (
    <div>
      {navigation.state === "loading" && <RouteLoader />}
      {navigation.state === "submitting" && <FormLoader />}
      <Outlet />
    </div>
  );
}
```

---

## 8. Performance Considerations

**Debounced loading:**

```javascript
function useDebouncedLoading() {
  const navigation = useNavigation();
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    if (navigation.state === "loading") {
      const timer = setTimeout(() => setShowLoader(true), 100);
      return () => clearTimeout(timer);
    } else {
      setShowLoader(false);
    }
  }, [navigation.state]);

  return showLoader;
}
```

**Avoid flash of loader:**

- Only show after delay
- Hide immediately when done
- Use smooth transitions

---

## 9. Accessibility

Make loaders accessible:

```javascript
function Loader() {
  return (
    <div role='status' aria-live='polite' className='loading-overlay'>
      <div className='loader' aria-hidden='true' />
      <span className='sr-only'>Loading...</span>
    </div>
  );
}
```

**Accessibility features:**

- `role="status"` for screen readers
- `aria-live="polite"` for announcements
- Screen reader text with `.sr-only`

---

## 10. Best Practices

- Show loaders for operations > 100ms
- Use consistent loading indicators
- Provide feedback for all async operations
- Test loading states thoroughly
- Consider accessibility
- Avoid overusing global loaders

Loading indicators provide essential user feedback during navigation and data operations, improving the overall user experience of React Router applications.

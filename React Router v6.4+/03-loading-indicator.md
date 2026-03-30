# React Router v6 Loading Indicator Documentation

## Overview

This project demonstrates how to display a loading indicator during route transitions in React Router v6. When users navigate between routes with loaders, a loading state is shown before the new page renders.

What it solves:

- Show user feedback during data fetching
- Prevent UI from appearing unresponsive
- Improve perceived performance
- Better user experience during navigation

Who it's for:

- React developers building SPAs that need visual feedback during route loading

Main Goal:

- Display a loading indicator while React Router is fetching data or rendering new routes

## Architecture / Pattern

Pattern Used:

- Component-based architecture (React)
- useNavigation hook from React Router v6
- Nested routing with AppLayout
- Conditional rendering based on navigation state

Folder Structure Idea:

```
src/
├── ui/
│   ├── AppLayout.jsx
│   ├── Loader.jsx
│   └── Header.jsx
├── features/
│   ├── cart/
│   │   └── CartOverview.jsx
│   ├── menu/
│   │   ├── Menu.jsx
│   │   └── MenuItem.jsx
├── services/
│   └── apiRestaurant.js
├── App.jsx
```

Key Idea:

- `useNavigation()` hook tracks router state
- Detects when navigation is "loading"
- Displays Loader component over content
- Loader disappears when route finishes loading

## Application Flow

1. User clicks a navigation link
2. React Router starts navigating to the new route
3. `useNavigation()` returns state "loading"
4. AppLayout renders Loader component conditionally
5. Data loader fetches data from API
6. Route renders component
7. Navigation state returns to "idle"
8. Loader disappears

## Components

### AppLayout

Purpose:

- Main layout component that wraps all pages
- Detects navigation state and conditionally shows loader

Code:

```javascript
import Header from "./Header";
import CartOverview from "../features/cart/CartOverview";
import { Outlet, useNavigation } from "react-router-dom";
import Loader from "./Loader";

function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  return (
    <div className="layout">
      {isLoading && <Loader />}
      <Header />
      <main>
        <Outlet />
      </main>
      <CartOverview />
    </div>
  );
}

export default AppLayout;
```

Explanation:

- `useNavigation()` provides navigation state information
- `navigation.state` can be "idle", "loading", or "submitting"
- `isLoading` is true during route transitions
- Loader is conditionally rendered only when loading

### Loader

Purpose:

- Display a loading spinner or message overlay
- Inform user that content is being loaded

Code:

```javascript
function Loader() {
  return (
    <div className="loader">
      <div className="spinner"></div>
      <p>Loading...</p>
    </div>
  );
}

export default Loader;
```

Explanation:

- Simple component that renders a loading UI
- Can be styled with CSS to show spinner or animation
- Positioned as overlay over main content
- Displayed conditionally from AppLayout

### Header

Purpose:

- Display navigation and page title
- Render on all pages

Code:

```javascript
function Header() {
  return (
    <header>
      <nav>{/* Navigation links */}</nav>
    </header>
  );
}

export default Header;
```

Explanation:

- Persistent across all pages
- Contains navigation links
- Remains visible during loading

### CartOverview

Purpose:

- Display cart summary or count
- Show on all pages

Code:

```javascript
function CartOverview() {
  return <div className="cart-overview">{/* Cart info */}</div>;
}

export default CartOverview;
```

Explanation:

- Always visible at bottom or side of page
- Shows current cart state
- Accessible from all routes

## Hooks & Methods

- `useNavigation()`: React Router hook that returns current navigation state
- `navigation.state`: String value indicating current state ("idle", "loading", "submitting")
- Conditional rendering: Show/hide components based on state

## Navigation States

```
Idle State:
└─ No navigation happening
└─ Loader hidden
└─ Normal content visible

Loading State:
└─ Route transition in progress
└─ Loader displayed
└─ Content may be old or hidden

Idle State (after load):
└─ New route rendered
└─ Loader hidden
└─ New content visible
```

## Data Flow

```
User navigates → useNavigation() detects "loading"
                              ↓
                    Loader renders on screen
                              ↓
                   Route loader fetches data
                              ↓
                   Component renders with data
                              ↓
            useNavigation() detects "idle"
                              ↓
                        Loader removed
                              ↓
                   New page fully visible
```

## CSS Example

```css
.layout {
  position: relative;
  min-height: 100vh;
}

.loader {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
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

## Best Practices Used

- Show loading feedback during navigation
- Keep UI responsive and interactive
- Load from AppLayout (top-level component)
- Use React Router's built-in hooks
- Position loader as overlay
- Make loading state clear to user

## Possible Improvements

- Add skeleton screens instead of spinner
- Show progress bars for slow loads
- Display error messages if loading fails
- Add timeout handling
- Preserve scroll position on navigation
- Add loading messages or tips
- Implement progressive loading (streamed data)

## Summary

- `useNavigation()` hook detects navigation state
- Conditionally render Loader when state is "loading"
- Loader displays as overlay during route transitions
- AppLayout manages loader visibility
- Improves perceived performance and user experience

## Relationship to Previous Files

- **01-react-router-setup.md**: Establishes AppLayout structure that wraps all content
- **02-loader.md**: Fetches data before rendering routes
- **03-loading-indicator.md**: Shows feedback during the data fetching process

The loading indicator bridges the gap between initiating navigation (01) and completing data loading (02).

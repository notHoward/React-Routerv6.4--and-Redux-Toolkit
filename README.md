# Fast React Pizza 🍕

A modern pizza ordering web application built with React, Redux Toolkit, React Router v6.4+, and Tailwind CSS. This project demonstrates a complete single-page application with routing, state management, form handling, and geolocation features.

## Project Overview

Fast React Pizza is a real-world React application that showcases best practices for:

- **State Management**: Global user and cart state with Redux Toolkit
- **Routing**: Advanced React Router v6.4+ patterns with loaders and actions
- **Async Operations**: API integration with loading states and error handling
- **Form Handling**: Validation, user input, and action-based form submissions
- **Geolocation**: Browser Geolocation API with reverse geocoding
- **UI/UX**: Responsive design with Tailwind CSS

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── features/              # Feature modules (Redux slices + components)
│   ├── user/             # User authentication & geolocation
│   ├── cart/             # Shopping cart management
│   ├── menu/             # Pizza menu display
│   └── order/            # Order creation & tracking
├── services/             # API service layer
│   ├── apiGeocoding.js   # Geolocation service (BigDataCloud)
│   └── apiRestaurant.js  # Pizza delivery API service
├── ui/                   # Shared UI components
├── utils/                # Helper functions
├── App.jsx               # Router configuration
├── store.js              # Redux store setup
└── main.jsx              # React entry point
```

## Core Technologies

- **React 18**: UI library
- **Vite**: Build tool and dev server
- **Redux Toolkit**: State management with createSlice & createAsyncThunk
- **React Router v6.4+**: Client-side routing with loaders and actions
- **Tailwind CSS**: Utility-first CSS framework
- **React Fast Pizza API**: External API for menu and orders
- **BigDataCloud**: Reverse geocoding for address lookup

## Documentation

### 📚 [Redux Toolkit Learning Path](./Redux%20Toolkit/README.md)

13 comprehensive guides covering Redux state management in this project:

1. **Fundamentals**: User state modeling, types & actions
2. **Core Features**: User state updates, cart operations
3. **Advanced Patterns**: Selectors, thunks, async operations
4. **Integration**: Router integration, geolocation, form actions

**Quick Access:**

- [01-user-state-modeling.md](./Redux%20Toolkit/01-user-state-modeling.md) - Redux setup & createSlice
- [02-user-state-update.md](./Redux%20Toolkit/02-user-state-update.md) - useDispatch & useSelector
- [03-cart-state-modeling.md](./Redux%20Toolkit/03-cart-state-modeling.md) - Cart structure & reducers
- [04-add-to-cart-flow.md](./Redux%20Toolkit/04-add-to-cart-flow.md) - MenuItem integration
- [05-cart-overview-selectors.md](./Redux%20Toolkit/05-cart-overview-selectors.md) - Computed selectors
- [06-cart-page-display.md](./Redux%20Toolkit/06-cart-page-display.md) - Cart page layout
- [07-delete-cart-items.md](./Redux%20Toolkit/07-delete-cart-items.md) - Delete operations
- [08-update-cart-quantities.md](./Redux%20Toolkit/08-update-cart-quantities.md) - Quantity management
- [09-cart-for-new-orders.md](./Redux%20Toolkit/09-cart-for-new-orders.md) - Order integration
- [10-redux-thunks.md](./Redux%20Toolkit/10-redux-thunks.md) - Async operations
- [11-geolocation-integration.md](./Redux%20Toolkit/11-geolocation-integration.md) - **Project-Accurate**: User location & address
- [12-fetching-without-navigation.md](./Redux%20Toolkit/12-fetching-without-navigation.md) - **Project-Accurate**: React Router loaders
- [13-updating-without-navigation.md](./Redux%20Toolkit/13-updating-without-navigation.md) - **Project-Accurate**: Form actions & mutations

### 🛣️ [React Router v6.4+ Learning Path](./React%20Router%20v6.4%2B/README.md)

7 comprehensive guides covering routing and data fetching patterns:

1. **Setup**: Router configuration & nested routes
2. **Data Loading**: Loaders & prefetching strategies
3. **UX Features**: Loading indicators & error handling
4. **Dynamic Routes**: Parameters and data fetching
5. **Form Integration**: Form submissions with actions

**Quick Access:**

- [01-react-router-setup.md](./React%20Router%20v6.4%2B/01-react-router-setup.md) - Router & Outlet setup
- [02-loader.md](./React%20Router%20v6.4%2B/02-loader.md) - Data loaders
- [03-loading-indicator.md](./React%20Router%20v6.4%2B/03-loading-indicator.md) - useNavigation hook
- [04-error-handling.md](./React%20Router%20v6.4%2B/04-error-handling.md) - Error boundaries
- [05-data-fetching.md](./React%20Router%20v6.4%2B/05-data-fetching.md) - Dynamic routes & parameters
- [06-form-actions.md](./React%20Router%20v6.4%2B/06-form-actions.md) - Form submissions with validation
- [07-update-actions.md](./React%20Router%20v6.4%2B/07-update-actions.md) - Background updates with useFetcher

## Key Features Explained

### 👤 User Management

- Redux slice for user state (username, geolocation, address)
- Async thunk for fetching address from coordinates
- Browser Geolocation API integration
- Address lookup via BigDataCloud reverse geocoding

### 🛒 Shopping Cart

- Redux slice with CRUD operations (add, delete, update quantities)
- Memoized selectors for computed cart totals
- Persistent cart state during session
- Clear cart on successful order

### 🍕 Menu Browsing

- React Router loader for menu prefetching
- Categories and pizza descriptions
- Add-to-cart functionality with quantity management
- Responsive grid layout

### 📦 Order Management

- Create orders with customer details, phone, address
- Optional priority pricing (20% surcharge)
- Form validation with phone number regex
- Tracking by order ID
- Update order status (preparing → ready → out for delivery)
- Order status polling

## API Integration

### React Fast Pizza API

```
Base URL: https://react-fast-pizza-api.jonas.io/api
GET    /menu              - List all pizzas
GET    /order/:id         - Get order details
POST   /order             - Create new order
PATCH  /order/:id         - Update order status
```

### BigDataCloud Geolocation

```
GET https://api.bigdatacloud.net/data/reverse-geocode-client
?latitude={lat}&longitude={lon}
```

## Scripts

```bash
npm run dev      # Start dev server on http://localhost:5173
npm run build    # Build for production (dist/)
npm run lint     # Run ESLint
npm run preview  # Preview production build locally
```

## Learning Resources

- **Start with Redux**: Read the Redux Toolkit guides first (guides 01-10)
- **Add Routing**: Then explore React Router guides (01-07)
- **Then Advanced**: Study geolocation (Redux guide 11), loaders (React Router guide 02), and actions (React Router guide 06)
- **Real Code**: Check `src/` folder for actual implementations referenced in guides

## Development Tips

1. **Redux DevTools**: Install Redux DevTools browser extension for state debugging
2. **Network Tab**: Monitor API calls to understand data flow
3. **React DevTools**: Use React Profiler to find performance bottlenecks
4. **Form Validation**: Test phone number regex: `/^\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/`

## Build Status

✅ **73 modules** | Production build optimized with Vite

## License

Learn by doing - modify and experiment with this project!

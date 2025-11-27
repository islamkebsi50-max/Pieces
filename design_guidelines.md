# Design Guidelines: Auto Parts E-Commerce Application

## Design Approach
**Reference-Based Approach** drawing inspiration from modern automotive e-commerce (RockAuto, AutoZone) combined with contemporary marketplace aesthetics (Amazon, eBay). Focus on product discoverability, trust-building, and efficient compatibility matching.

## Typography System
- **Headings**: Inter or Public Sans (700 weight for page titles, 600 for section headers)
- **Body**: Same font family at 400 weight for descriptions, 500 for emphasis
- **Technical Details**: Monospace font (JetBrains Mono) for OEM numbers, part codes
- **Scale**: text-4xl for hero, text-2xl for page titles, text-lg for product names, text-base for descriptions

## Layout & Spacing System
**Tailwind Units**: Standardize on 4, 6, 8, 12, 16, 24 for consistent rhythm
- Section padding: py-16 desktop, py-12 mobile
- Card padding: p-6
- Component gaps: gap-6 for grids, gap-4 for lists
- Container: max-w-7xl with px-4 for content areas

## Component Library

### Navigation
- Sticky header with logo, search bar (prominent, centered), cart icon with badge
- Secondary nav bar: category dropdown, vehicle selector widget, account links
- Mobile: hamburger menu, slide-out drawer with full navigation

### Product Grid
- 4-column desktop (lg:grid-cols-4), 2-column tablet (md:grid-cols-2), single mobile
- Cards: product image (aspect-square), name, OEM number, price (bold, text-xl), stock indicator
- Hover state: subtle lift (shadow-lg transform scale-105)

### Vehicle Compatibility Matcher
- Prominent placement below hero or in sidebar
- Three sequential dropdowns: Make → Model → Year (dependent filtering)
- "Find Compatible Parts" button
- Display selected vehicle info as chip/badge

### Product Detail Page
- Two-column layout: large image gallery left (60%), details right (40%)
- Image gallery: main image + 4-6 thumbnails below
- Details panel: name, OEM number, price, stock availability, "Add to Cart" button (large, w-full)
- Tabbed section below: Description | Specifications | Compatible Vehicles (table format)

### Shopping Cart
- Slide-out drawer from right side (fixed overlay)
- Item rows: thumbnail, name, quantity selector (- button, number, + button), subtotal, remove icon
- Bottom section: subtotal, shipping estimate, total (bold), "Checkout" button (w-full)

### Admin Panel
- Sidebar navigation (fixed, w-64): Dashboard, Parts Management, Vehicles, Orders
- Main content area: data tables with sort/filter, action buttons (Edit, Delete)
- Forms: two-column layout for part/vehicle creation, image upload zone

### Search & Filters
- Filters sidebar (left, w-64): Category checkboxes, price range slider, stock availability toggle
- Active filters display as removable chips above results
- Sort dropdown: Price (Low-High), Newest, Most Popular

## Images Strategy

### Hero Section
**Large hero image**: Yes - automotive garage/workshop environment or organized parts display
- Full-width, h-96 on desktop, h-64 on mobile
- Overlay: semi-transparent gradient overlay for text readability
- Content: centered headline "Find the Right Parts for Your Vehicle", vehicle selector widget
- CTA buttons on image: blurred background (backdrop-blur-md bg-white/20)

### Product Images
- Square aspect ratio (1:1) for consistency
- White/neutral backgrounds for product clarity
- Placeholder dimensions: 400x400px minimum
- Category icons: use Font Awesome automotive icons (fa-car, fa-wrench, fa-oil-can)

### Trust Indicators
- Small partner brand logos (OEM manufacturer badges)
- Shipping/warranty icons in footer or below cart

## Page-Specific Layouts

### Homepage
1. Hero with vehicle selector
2. Featured categories grid (3-column: Engine Parts, Brakes, Filters, etc.)
3. Popular parts carousel
4. Trust badges section (Free Shipping, Warranty, Secure Checkout)
5. Newsletter signup

### Product Listing
- Filters sidebar (1/4 width) + Product grid (3/4 width)
- Breadcrumb navigation above results
- Results count and sort controls

### Checkout
- Multi-step progress indicator (Cart → Shipping → Payment)
- Two-column: Order summary (sticky right column), form (left)
- Form sections with clear headers, grouped inputs

## Interaction Patterns
- Instant search with dropdown suggestions (parts + vehicles)
- Real-time stock indicators (In Stock: green badge, Low Stock: orange, Out of Stock: red)
- Add to cart: brief success animation, cart badge increment
- Quantity selectors: disable minus at 1, disable plus at stock limit
- Loading states: skeleton screens for product grids

## Accessibility
- Form labels always visible (not placeholder-only)
- Focus states: ring-2 ring-offset-2 for all interactive elements
- ARIA labels for icon buttons (cart, search, remove)
- Adequate contrast ratios maintained throughout
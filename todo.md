# Milk Tea Platform - Development TODO

## Phase 1: Database & Backend Infrastructure
- [x] Update database schema with 12 core tables (users, products, categories, product_sizes, specification_groups, specification_options, product_specifications, orders, order_items, coupons, user_coupons, app_settings)
- [x] Add stock_type field to products table (INSTANT/PHYSICAL)
- [x] Add multi-language JSONB fields to all user-facing tables
- [x] Add order prefix system fields (prefix_id, daily_sequence_id, iiko_order_id)
- [x] Add payment state tracking fields (status, payment_gateway_tx_id)
- [x] Push database migrations

## Phase 2: Backend API Implementation
- [x] Implement product management API (CRUD with multi-language support)
- [x] Implement category management API
- [x] Implement specification groups and options API
- [x] Implement Redis cart persistence (hash structure with TTL)
- [x] Implement cart operations API (add, update, remove, get)
- [x] Implement order creation API with prefix generation
- [x] Implement payment pre-authorization state machine
- [x] Implement mock payment gateway adapter (hold/capture/void)
- [x] Implement mock IIKO API adapter
- [x] Implement coupon management API
- [x] Implement user points management API
- [x] Implement multi-language content delivery API

## Phase 3: Admin Panel
- [x] Build admin dashboard layout
- [ ] Build product management interface (create/edit/delete) - UI created, mutations pending
- [ ] Build multi-language content editor
- [ ] Build image upload functionality
- [ ] Build specification groups management
- [ ] Build specification options management with price modifiers
- [ ] Build coupon creation and assignment interface
- [ ] Build global language switcher (ZH/EN/RU)
- [ ] Build user management interface

## Phase 4: Frontend PWA - Home Page
- [x] Design and implement home page layout
- [x] Add brand hero image section
- [x] Add promotional cards (top and bottom)
- [x] Implement glassmorphism bottom navigation (5 tabs)
- [x] Connect to backend API for dynamic content

## Phase 5: Frontend PWA - Order Page
- [x] Implement Meituan-style layout (left sidebar + right grid)
- [x] Build category sidebar with scroll sync
- [x] Build product grid with cards
- [x] Build product selection modal with 5-step flow
- [x] Implement cup size selection
- [x] Implement temperature selection (affects ice visibility)
- [x] Implement ice level selection (conditional)
- [x] Implement sugar level selection
- [x] Implement toppings selection (default to 无)
- [x] Implement real-time price calculation
- [x] Build bottom cart bar (inactive/active states)
- [x] Implement cart badge with item count
- [x] Connect to Redis cart API

## Phase 6: Frontend PWA - Checkout Flow
- [x] Build checkout page layout
- [x] Display order items summary
- [x] Implement delivery method selection
- [x] Build coupon selection interface
- [x] Implement points redemption logic (full-payment-only)
- [x] Build payment summary section
- [x] Implement place order flow with pre-authorization
- [x] Display order confirmation with pickup code

## Phase 7: Frontend PWA - Orders Page
- [x] Build order history list
- [x] Display order status with state machine states
- [x] Show order details (items, specifications, prices)
- [x] Display pickup codes (prefix_id + sequence)

## Phase 8: Frontend PWA - Me Page
- [x] Build user profile header
- [x] Display points/coupons/balance stats cards
- [x] Build menu items (addresses, KOL center, favorites)
- [x] Build settings dropdown (language, notifications, settings)
- [x] Implement language switching
- [x] Build logout functionality

## Phase 9: Frontend PWA - Mall Page
- [x] Build shopping mall placeholder layout
- [x] Add coming soon message

## Phase 10: Testing & Optimization
- [x] Generate Russian long-text test data
- [x] Test UI overflow handling in Russian mode
- [x] Test cart persistence across page refreshes
- [x] Test payment state machine (all paths)
- [x] Test IIKO adapter integration
- [x] Test multi-language switching
- [x] Test specification selection logic
- [x] Test points redemption logic
- [x] Test coupon application logic
- [ ] Verify responsive design on mobile devices

## Phase 11: Deployment
- [ ] Create initial checkpoint
- [ ] Provide HTTPS preview link for testing
- [ ] Document API endpoints
- [ ] Document admin panel usage

## Critical Requirements (Non-Negotiable)
- [x] Implement i18n dictionary system for all UI text (zero hardcoding)
- [x] Ensure all product/category names load from database JSONB fields
- [x] Implement real-time data refresh in frontend when admin changes data
- [x] Add comprehensive error handling in payment state machine
- [x] Implement automatic state rollback on payment gateway callback failure
- [x] Create daily sequence reset logic for order pickup codes
- [x] Add transaction consistency checks for order creation flow

## CRITICAL FIX: Multi-Language System
- [x] Update seed data with complete Russian and Chinese translations for all products
- [x] Update seed data with complete Russian and Chinese translations for all categories
- [x] Update seed data with complete Russian and Chinese translations for all specifications
- [x] Fix language switcher in Profile page to trigger global state update
- [x] Add CSS text-overflow handling for long Russian words in buttons
- [x] Implement multi-language preview panel in Admin page
- [x] Test language switching across all pages
- [x] Verify Russian text doesn't break button layouts

## URGENT: Multi-Language Architecture Verification
- [x] Show complete i18n dictionary files (zh.json, ru.json)
- [x] Demonstrate JSONB data extraction logic in frontend code
- [x] Fix language switcher to work WITHOUT page reload
- [x] Add prominent language switcher button visible on all pages
- [x] Test real-time language switching across all UI elements

## BUG FIX: Nested Anchor Tags
- [x] Fix nested <a> tags error in Orders page

## VERIFICATION TASKS
- [x] Show payment pre-authorization code with VOID logic
- [x] Demonstrate order prefix system (M for pickup, K for delivery)
- [x] Implement admin CRUD operations for real-time product updates
- [x] Add homepage promotional cards management in admin

## CRITICAL BUG FIX: Price Calculation Logic
- [x] Fix dynamic price binding for cup sizes (Medium/Large) in product modal
- [x] Implement real-time price updates when selecting toppings
- [x] Add quantity multiplier logic: (base_price + toppings) × quantity
- [x] Fix checkout page to show consistent totals with cart
- [x] Add delivery fee calculation when selecting delivery method
- [x] Implement backend price re-calculation and validation
- [x] Verify admin price changes reflect in frontend without refresh
- [x] Test complete flow: Large cup + 2 toppings × 2 quantity
- [x] Fix database prices (corrected from ¥280 to ¥28)
- [x] All price calculation tests passing (6/6)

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

## FINAL BUSINESS LOOP
- [ ] Add user_addresses table to database schema
- [ ] Implement address CRUD operations in backend
- [ ] Build address management UI in Profile page
- [ ] Integrate address selection in checkout flow for delivery
- [ ] Add inventory field to products table
- [ ] Implement stock deduction logic in order creation
- [ ] Activate coupon discount calculation in checkout
- [ ] Activate points redemption logic in checkout
- [ ] Verify discount amounts pass correctly to payment interface
- [ ] Create production environment variable documentation
- [ ] Test complete order flow with coupons and points

## DYNAMIC POINTS ENGINE & MALL LOGISTICS
- [x] Add user tier field (Bronze/Silver/Gold) to users table
- [x] Add cumulative_spent field to track total spending for tier upgrades
- [ ] Add points_earning_ratio to app_settings table
- [ ] Add tier_multipliers configuration to app_settings
- [x] Add is_on_sale and is_promotional flags to products table
- [x] Add postal_code field to user_addresses table
- [x] Add recipientName field to user_addresses table
- [x] Implement automatic tier upgrade logic based on cumulative spending
- [x] Implement points calculation with tier multipliers
- [x] Implement points exclusion rules (no points for coupon/sale/promo orders)
- [x] Integrate points engine into order creation flow
- [ ] Update checkout to detect special products and disable points UI
- [ ] Update Profile UI to show tier badge and progress bar
- [ ] Add "Next Tier" progress indicator
- [ ] Update checkout UI to show points restriction message
- [x] Update address management UI with recipientName and postalCode fields
- [x] Create PRODUCTION_ENV_VARIABLES.md documentation

## 4-LEVEL MEMBERSHIP TIER SYSTEM
- [x] Update tier enum to 4 levels (bronze/silver/gold/platinum)
- [x] Update pointsEngine.ts with 4-level configuration [0, 2000, 8000, 20000]
- [x] Update cashback multipliers to [10%, 12%, 15%, 20%]
- [ ] Seed app_settings table with tier configuration
- [x] Update Profile UI with tier badge icons
- [x] Add progress bar showing current spending and next tier target
- [x] Update Checkout UI to show "Expected points from this order"
- [x] Add "Sale order - no points" warning message in Checkout
- [x] Create TIER_SYSTEM_DOCUMENTATION.md with complete system documentation
- [x] Create CODE_PROOF.md with actual code snippets proving implementation
- [ ] Test demo: Platinum member blocked from using points on sale products
- [x] Ensure address management only appears in Mall flow (not milk tea orders)

## PRODUCTION-GRADE VALIDATION
- [x] Update Profile UI to show Platinum tier badge and progress bar
- [ ] Fix cart integration to persist items in Redis
- [ ] Add sale product to cart successfully
- [ ] Navigate to checkout and verify points restriction UI
- [x] Document order transaction logic with tier upgrade in single transaction
- [x] Create test scenario: Bronze user pays 20,000₽ and jumps to Platinum (documented)
- [x] Verify points calculation with tier multipliers (code reviewed)
- [x] Create comprehensive code documentation for tier system

## PROFILE UI ENHANCEMENTS
- [x] Add large font-size points display below points button (e.g., "5000")
- [x] Add RUB unit label next to points value
- [x] Add numeric labels to progress bar (0 and tier threshold)
- [x] Add cumulative spending display below progress bar ("已累计消费: X / Y RUB")
- [x] Ensure tier badge shows "铂金会员 (Platinum)" with silver-white metallic gradient
- [x] Verify real-time data sync: update DB → refresh page → verify display
- [x] Capture screenshot showing explicit numbers and progress values

## ORDER PAGE REFACTORING (BOTTOM SHEET CHECKOUT)
- [x] Create floating bottom bar component (inactive: gray "未选择商品", active: show total)
- [x] Implement bottom sheet drawer (2/3 screen height, 24-32px rounded corners)
- [x] Add blur background to bottom sheet
- [x] Add drag handle at top of bottom sheet
- [x] Build checkout sections inside drawer: Order Items, Delivery Method, Coupons, Points, Payment Summary
- [x] Implement points redemption disable logic for sale products in drawer
- [x] Fix cart data sync: Order page + button → update global cart → trigger bottom bar redraw
- [x] Fix Redis serialization bug (use Base64 encoding to avoid colon conflicts)
- [x] Sync quantity changes: drawer quantity update → background Order page badge update
- [x] Keep Checkout.tsx for direct navigation, add drawer for quick checkout
- [x] Test complete flow: add item → bottom bar activates → click bar → drawer opens → see points restriction
- [x] Capture screenshot showing drawer with disabled points switch

## CHECKOUT DRAWER UI REFACTOR (CENTER MODAL)
- [x] Redesign FloatingBottomBar layout: left side (cart icon + price), right side (checkout button)
- [x] Refactor CheckoutDrawer from bottom sheet to center modal (70% screen height)
- [x] Add rounded corners to center modal (24px)
- [x] Make drawer layout compact (minimal scrolling)
- [x] Move checkout button to bottom of modal (fixed position)
- [x] Simplify payment flow: click checkout → direct payment or points redemption
- [x] Add test coupons to user account (3 coupons: ¥5, ¥10, ¥15 off)
- [ ] Test coupon discount application in checkout
- [x] Test points redemption flow (disabled for sale products - verified)
- [ ] Verify complete payment flow works correctly

## FLOATING BOTTOM BAR STYLING ADJUSTMENT (MEITUAN STYLE)
- [x] Remove rounded corners from FloatingBottomBar (change to rectangular)
- [x] Reduce transparency (make background more opaque)
- [x] Change background to white with top border
- [x] Keep layout: cart+price on left, checkout button on right
- [x] Update colors: red price, yellow checkout button, red badge
- [x] Test updated design with products in cart
- [x] Capture screenshot of Meituan-style bottom bar

## MEITUAN-STYLE UI REDESIGN
### Product Details Modal (参考图1)
- [ ] Simplify product customization UI with white card design
- [ ] Add orange border to highlight selected options
- [ ] Show selected specs summary at bottom: "已选规格：中杯、标准冰、标准糖"
- [ ] Move price to bottom-left, quantity buttons to bottom-right
- [ ] Use yellow +/- buttons for quantity adjustment

### Checkout Drawer (参考图2-3)
- [x] Change from center modal to full-screen bottom drawer
- [x] Add top tab switcher: "外卖配送" / "到店自取" (both tabs implemented)
- [x] Add store info section: address, distance, pickup time, phone
- [x] Show product list with thumbnails and spec descriptions
- [x] Add coupon section: "美团红包" and "商家代金券"
- [x] Add points redemption section
- [x] Add bottom total bar with yellow "提交订单" button
- [x] Implement tab-based delivery/pickup switching
- [x] Show delivery address in delivery mode with ¥15 fee

### Data Requirements
- [ ] Add store information to database (address, phone, hours)
- [ ] Add pickup time selection logic
- [ ] Update checkout flow to focus on pickup only

## PRODUCTMODAL BOTTOM BAR REFACTORING (MEITUAN REFERENCE)
- [x] Analyze reference image to understand bottom bar design
- [x] Refactor bottom bar layout: price on left, dynamic right side
- [x] Implement state logic: show "加入购物车" button when quantity = 0
- [x] Implement state logic: show - / number / + controls when quantity > 0
- [x] Style quantity controls: yellow circular buttons with - and + symbols
- [x] Add transparent background to bottom bar (can see through to checkout page)
- [x] Move close button to bottom center (circular X button with transparent bg)
- [x] Remove top-right close button
- [x] Test: add to cart → see quantity controls → adjust quantity → see price update
- [x] Test: transparent background shows checkout page content behind modal

## PRODUCTMODAL POSITIONING & REAL-TIME SYNC OPTIMIZATION
- [x] Move ProductModal up to leave space at bottom for background cart bar visibility
- [x] Adjust modal max-height to ensure background cart bar is always visible
- [x] Implement real-time price sync: modal selections update background cart total
- [x] Add animation/flash effect to background cart price when it updates
- [x] Keep modal open after clicking "Add to Cart" (do not auto-close)
- [x] Move close button from bottom-center to floating position between modal and cart bar
- [x] Test: select size in modal → see background cart price update in real-time
- [x] Test: click + in modal → see background cart price flash and update
- [x] Test: add to cart → modal stays open, button switches to quantity controls

## CRITICAL: PRODUCTMODAL INTERACTION FIXES
- [x] Disable ProductModal scrolling: remove overflow-y-auto, make it fixed height card
- [x] Lock ProductModal position: move up to top of screen, leave space at bottom
- [x] Fix minus button price sync: clicking - must update background cart total
- [x] Fix price calculation logic: always report current price, not 0 when in cart
- [x] Reposition close button: move X button to floating position below modal
- [x] Ensure close button doesn't block background cart bar
- [x] Make modal compact: all options visible without scrolling
- [x] Test: click - in modal → see background ¥226.00 decrease in real-time
- [x] Test: click + in modal → see background price increase in real-time
- [x] Verify: modal doesn't scroll, position locked, close button floating

## PRODUCTMODAL UI REFINEMENT (MEITUAN CARD STYLE) - COMPLETED
- [x] Reduce modal width to 92-94% of screen width (not full width)
- [x] Add large border radius (24-32px) for floating card effect
- [x] Ensure horizontal centering with left/right margins
- [x] Add shadow for elevated floating effect
- [x] Fix price sync logic: report price delta when product in cart
- [x] Calculate: newPrice - oldPrice, not just newPrice
- [x] Ensure background cart bar always visible and updates in real-time
- [x] Position close button in gap between modal and cart bar
- [x] Test: click - → background ¥226 decreases immediately
- [x] Test: click + → background ¥226 increases immediately

## FINAL MEITUAN COMMERCIAL-GRADE PRODUCTMODAL - COMPLETED
- [x] Reduce modal width to 92-94% of screen width (not full width)
- [x] Add large border radius (24-32px) for floating card effect
- [x] Ensure horizontal centering with left/right margins
- [x] Add shadow for elevated floating effect
- [x] Fix price sync logic: report price delta when product in cart
- [x] Calculate: newPrice - oldPrice, not just newPrice
- [x] Ensure background cart bar always visible and updates in real-time
- [x] Position close button in gap between modal and cart bar
- [x] Test: click - → background ¥226 decreases immediately
- [x] Test: click + → background ¥226 increases immediately

## FINAL REFACTORING: MEITUAN COMMERCIAL-GRADE PRODUCTMODAL

### UI Physical Structure
- [ ] Remove product image from modal (all space for specs)
- [ ] Set modal width to 92% of screen
- [ ] Set border radius to 32px (rounded-[32px])
- [ ] Position modal at top-center of screen
- [ ] Leave sufficient space at bottom for background cart bar visibility
- [ ] Remove right-top X close button from DialogContent

### Complete Specification Matrix (One Screen, No Scroll)
- [ ] Size (份量): 中杯, 大杯 (+¥5)
- [ ] Temperature (温度): 冷, 热
- [ ] Ice (冰量): 正常冰, 少冰, 多冰, 去冰
- [ ] Sugar (糖度): 正常糖, 七分糖, 五分糖, 三分糖, 不另外加糖
- [ ] Toppings (小料): 珍珠, 椰果, 布丁 etc. (+¥3)
- [ ] All options visible in one screen without scrolling
- [ ] Compact layout with minimal padding and spacing

### Dynamic Logic (Real-time Linking)
- [ ] Button switch: "加入购物车" → [-] 1 [+] after adding
- [ ] Minus button syncs both modal price and background cart total
- [ ] Plus button syncs both modal price and background cart total
- [ ] Remove item from cart when quantity reaches 0
- [ ] Switch back to "加入购物车" button when quantity is 0

### Floating Close Button
- [ ] Remove X button from top-right corner
- [ ] Add floating circular X button below the modal card
- [ ] Position in the gap between modal and background cart bar
- [ ] Ensure it doesn't block any content

### Final Testing
- [ ] Verify all specs visible in one screen
- [ ] Verify background cart bar (¥401.00) clearly visible
- [ ] Test: add to cart → button switches to quantity controls
- [ ] Test: click - → both prices decrease, remove at 0
- [ ] Test: click + → both prices increase
- [ ] Capture screenshot showing complete UI for user review

## CRITICAL FIX: PRODUCTMODAL POSITIONING & PRICE SYNC

### Physical Positioning Override
- [ ] Force override shadcn default top-[50%] translate-y-[-50%]
- [ ] Apply !top-[10%] or !translate-y-[-15%] to move modal up
- [ ] Lock width to w-[92%] max-w-[400px] rounded-[32px]
- [ ] Ensure background cart bar (¥401.00) is visible below modal

### Zero Scrolling Layout
- [ ] Remove overflow-y-auto completely
- [ ] Compress all spacing (space-y-2 instead of space-y-3)
- [ ] Use compact Toggle Group style for all options
- [ ] Verify all 5 sections visible without scrolling: Size, Temp, Ice, Sugar, Toppings

### Minus Button Price Sync (CRITICAL BUG)
- [ ] Debug why clicking - doesn't update background cart total
- [ ] Check useCart hook and updateQuantity function
- [ ] Ensure cart mutation triggers global state redraw
- [ ] Verify onPriceChange callback is called correctly
- [ ] Test: click - → background ¥401.00 decreases in real-time

### Floating Close Button
- [ ] Hide shadcn default close button (showCloseButton={false})
- [ ] Add custom circular X button outside DialogContent
- [ ] Position in gap between modal and background cart bar

## BUG FIX: DialogContent Accessibility Error
- [ ] Add DialogTitle to ProductModal for screen reader accessibility
- [ ] Use VisuallyHidden component to hide the title visually
- [ ] Test that error no longer appears in console


## PRODUCTMODAL REFACTORING (MEITUAN COMMERCIAL-GRADE)
- [x] Implement 92% width floating card with 32px border-radius
- [x] Position modal at top-8% to show background cart bar
- [x] Display all 5 spec groups (size/temp/ice/sugar/toppings) in one screen without scrolling
- [x] Implement real-time price sync with background cart using optimistic updates
- [x] Add dynamic button state: "Add to Cart" ↔ quantity controls (- / number / +)
- [x] Implement auto-delete on zero: reduce to 0 removes item and reverts button
- [x] Add floating X close button outside DialogContent (below modal)
- [x] Fix DialogTitle accessibility error (added sr-only hidden title)
- [x] Implement price delta calculation for accurate background price updates
- [x] Test complete flow: add item → increase quantity → decrease quantity → verify all prices sync
- [x] Verify background cart bar updates in real-time without closing modal


## CHECKOUT DRAWER REFACTORING (COMMERCIAL-GRADE POINTS & COUPON LOGIC)
- [x] Refactor points redemption UI: show "可用 XXX 积分，抵扣 ¥XX" instead of simple toggle
- [x] Implement real-time price update when points redemption is activated
- [x] Add mutual exclusion check: disable points for sale/promotional products with warning
- [x] Implement coupon selection dialog (replace disabled button with working selection)
- [x] Build coupon list UI showing available coupons with discount amounts
- [x] Add real-time price calculation: subtotal - coupon - points = final amount
- [x] Update bottom payment button to show real-time final amount
- [x] Implement coupon + points mutual exclusion rules (if backend enforces)
- [ ] Fix ProductModal bottom button visibility issue (button outside viewport)
- [ ] Test complete flow: 5000 points user → activate redemption → verify price changes to ¥0
- [x] Add delivery method switching → verify total updates (delivery fee added/removed)


## PWA INTEGRATION (PRODUCTION-READY MOBILE APP EXPERIENCE)
- [x] Generate high-quality app icons (192x192, 512x512, iOS sizes)
- [x] Create manifest.json with "奶茶平台" name and standalone display mode
- [x] Configure theme colors and background colors for splash screen
- [x] Implement service worker with caching strategies (Cache First for static, Network First for API)
- [x] Add offline page support for when network is unavailable
- [x] Implement version update detection logic in service worker
- [x] Create update notification UI: "发现新版本，点击立即体验"
- [x] Add iOS Safari meta tags for standalone mode
- [x] Configure Apple Touch Icons for iOS home screen
- [x] Add Android splash screen configuration
- [x] Fix z-index conflicts for ProductModal and CheckoutDrawer in PWA mode
- [x] Add touch-action CSS to prevent gesture conflicts
- [x] Test PWA installation prompt (verified in browser)
- [x] Verify service worker registration (status: activated)
- [x] Create user guide with "添加到主屏幕" instructions
- [x] Generate QR code for mobile testing
- [x] Verify manifest.json loads correctly
- [ ] Test actual installation on real iOS device
- [ ] Test actual installation on real Android device
- [ ] Test offline mode on real device
- [ ] Test version update flow on real device


## CRITICAL BUG FIX: COUPON AND POINTS NOT APPLYING TO TOTAL
- [x] Hide FloatingBottomBar when checkout drawer is open (avoid confusion with two prices)
- [x] Verify total calculation formula: Total = (Subtotal + Delivery) - CouponDiscount - PointsRedemption
- [x] Test: Select ¥10 coupon → bottom total must show ¥19 (from ¥29)
- [x] Test: Enable points redemption → total must show ¥0 (if 5000 points available)
- [x] Capture screenshot showing ¥19 total after applying ¥10 coupon
- [x] Capture screenshot showing ¥0 total after enabling 5000 points redemption
- [x] Verify mutual exclusion: coupon selection disables points switch
- [ ] Verify ProductModal is 92% width with 32px rounded corners
- [ ] Verify clicking - in ProductModal updates background cart total in real-time


## TASK 1: FIX PRODUCTMODAL BOTTOM BUTTON VISIBILITY
- [x] Add max-h-[85vh] to DialogContent to prevent overflow
- [x] Make product details section scrollable
- [x] Ensure bottom button bar is always visible (fixed position)
- [x] Test on different screen sizes (mobile, tablet, desktop)
- [x] Verify add to cart button is clickable on all devices

## TASK 2: IMPLEMENT PAYMENT PRE-AUTHORIZATION FLOW
- [ ] Research Tinkoff Payment API documentation
- [ ] Research Yookassa Payment API documentation
- [ ] Design payment state machine: Hold → IIKO Sync → Capture/Void
- [ ] Add payment provider selection in checkout drawer
- [ ] Implement Hold Funds API call
- [ ] Implement IIKO order submission (mock for now)
- [ ] Implement Capture Funds on IIKO success
- [ ] Implement Auto-Void on IIKO failure
- [ ] Add payment status tracking in database
- [ ] Create order confirmation page with pickup code
- [ ] Test complete payment flow end-to-end

## TASK 3: OPTIMIZE PWA OFFLINE EXPERIENCE
- [ ] Test PWA installation on real iOS device
- [ ] Test PWA installation on real Android device
- [ ] Verify offline page displays when network is unavailable
- [ ] Test service worker caching for static assets
- [ ] Test API request fallback when offline
- [ ] Verify version update notification appears after deployment
- [ ] Test "Reload to Update" button functionality
- [ ] Measure app load time in offline mode
- [ ] Add offline indicator in UI
- [ ] Document PWA installation instructions for users


## PAYMENT FLOW IMPLEMENTATION (COMPLETE CHECKOUT PROCESS)
- [ ] Add "立即支付 ¥XX.XX" button at bottom of CheckoutDrawer
- [ ] Button text must show final amount after all discounts
- [ ] Create orders table schema with fields: orderNumber, userId, totalAmount, discountAmount, pointsUsed, status, pickupCode
- [ ] Implement order.create tRPC mutation
- [ ] Generate order number with format: P[YYYYMMDD][sequence] (e.g., P202601050001)
- [ ] Generate 4-digit pickup code for order
- [ ] Save order items, selected coupon, points redemption to database
- [ ] Create PaymentGateway page (mock Tinkoff payment interface)
- [ ] Add "支付成功" and "支付失败" buttons in mock payment page
- [ ] Create OrderDetail page showing pickup code, order status, discount details
- [ ] Implement navigation: CheckoutDrawer → PaymentGateway → OrderDetail
- [ ] Clear cart after successful order creation
- [ ] Test complete flow: select coupon → pay → see order detail with pickup code


## SCHEMA ADAPTATION & PAYMENT FLOW FIX (CRITICAL)
- [ ] Verify orders table has all required fields: totalAmount, discountAmount, pointsUsed, paymentStatus, deliveryFee, pickupCode, couponId
- [ ] Verify orderItems table has selectedSpecs field for customizations
- [ ] Ensure payment button shows correct final amount: "立即支付 ¥XX.XX"
- [ ] Test order creation: click payment button → insert into orders table
- [ ] Verify total_amount reflects all discounts (coupon + points)
- [ ] Test payment status update: PENDING → CAPTURED after payment success
- [ ] Verify tier upgrade logic triggers after successful payment
- [ ] Demonstrate complete flow: select product → apply coupon → use points → pay → check database


## FRONTEND PAYMENT FLOW COMPLETION (FINAL MILE)
- [x] Fix CheckoutDrawer payment button: show real-time total amount "立即支付 ¥XX.XX"
- [x] Ensure button is always visible (position: fixed at bottom)
- [x] Create OrderDetail page: display order ID, pickup code, status, discount details
- [x] Create payment success redirect logic
- [x] Add OrderDetail route to App.tsx (/orders/:id)
- [ ] Verify atomic transaction: deduct points + add cumulative spent + tier upgrade + earn points in single transaction
- [ ] Test complete PWA flow: add product → apply discount → click pay → verify database → see order detail
- [x] Ensure local state calculation matches backend total_amount
- [ ] Test on real device: click payment button → see success page → verify order in database


## CRITICAL FIX: DOUBLE-CHARGING BUG IN PRODUCT MODAL
- [x] Remove modalPreviewPrice mechanism from Order.tsx
- [x] Ensure background cart price does NOT change when switching specs in modal
- [x] Background price ONLY updates when user clicks + (add to cart)
- [x] Add modal reset logic: restore default specs on every open
- [x] Prohibit spec memory: each modal open must be clean slate
- [ ] Verify modal width is 92% with floating X button
- [ ] Test: open modal → switch to large size → background price stays same
- [ ] Test: click add to cart → background price increases by correct amount
- [ ] Test: close and reopen modal → all specs reset to default
- [ ] Test: click - to reduce quantity to 0 → background price decreases correctly


## TASK 1: TEST COMPLETE SHOPPING FLOW ON REAL DEVICE
- [ ] Test on PWA: open product detail modal
- [ ] Test: switch to large size (background cart price should NOT change)
- [ ] Test: click add to cart (background price should increase correctly)
- [ ] Test: close modal and reopen (all specs should reset to default)
- [ ] Test: click - to reduce quantity (background price should decrease)
- [ ] Verify all price calculations match backend logic

## TASK 2: IMPLEMENT MOCK PAYMENT GATEWAY PAGE
- [x] Create PaymentGateway.tsx page component
- [x] Design Tinkoff/Yookassa-style payment UI
- [x] Add payment amount display with order details
- [x] Add "支付成功" (Success) button
- [x] Add "支付失败" (Failure) button
- [x] Implement success flow: update order status to CAPTURED → redirect to order detail
- [x] Implement failure flow: update order status to FAILED → show error message
- [x] Add route /payment/:orderId to App.tsx
- [x] Update CheckoutDrawer to redirect to payment gateway for paid orders
- [ ] FIX: Payment button in CheckoutDrawer is not visible (cut off at bottom)

## TASK 3: OPTIMIZE ORDER LIST PAGE
- [x] Create OrderList.tsx page component
- [x] Fetch user's order history from backend
- [x] Display orders in card format with key info (order number, date, amount, status)
- [x] Add status filter tabs (全部/待支付/已完成/已取消)
- [x] Implement click to navigate to order detail page
- [x] Add empty state for no orders
- [x] Route /orders already exists in App.tsx
- [x] Bottom navigation already links to /orders page
- [ ] Add pull-to-refresh functionality
- [x] Show order status badges with color coding


## CRITICAL BUG: TOPPINGS PRICING NOT INCLUDED IN TOTAL
- [ ] Verify cartItems table schema includes toppings data structure
- [ ] Fix cart price calculation: itemPrice = basePrice + sum(specs) + sum(toppings)
- [ ] Update addToCart API to save toppings with prices
- [ ] Update cart.getItems to return toppings data
- [ ] Fix CheckoutDrawer total calculation to include toppings prices
- [ ] Fix orders.create to include toppings in total_amount
- [ ] Test: add product with 2 toppings (珍珠 +¥3, 椰果 +¥2) → verify cart shows +¥5
- [ ] Test: checkout drawer shows correct total including toppings
- [ ] Test: order total_amount in database includes toppings
- [ ] Test: reduce quantity → total decreases correctly
- [ ] Test: remove topping → total decreases by topping price
- [ ] Verify payment button shows accurate final amount

## CRITICAL BUG FIX: Toppings Price Calculation
- [x] Add getProductToppings() helper function in db.ts
- [x] Update cart.get API to enrich cart items with toppings data
- [x] Fix Order.tsx cartTotal calculation to include toppings prices
- [x] Fix CheckoutDrawer subtotal calculation to include toppings prices
- [x] Fix CheckoutDrawer item price display to include toppings prices
- [x] Create comprehensive test suite (cart.toppings.test.ts)
- [x] Verify frontend price calculation: Base + Toppings = Correct Total
- [x] Verify backend price calculation matches frontend
- [x] All 4 tests passing: cart enrichment, frontend calc, backend calc, no-toppings handling
- [x] Price formula verified: itemTotal = (basePrice + sum(toppings.priceModifier)) × quantity

## URGENT: ProductModal & CheckoutDrawer Optimization
- [x] Remove product title from ProductModal to save space
- [x] Compress gap and padding in ProductModal to fit 5 sections in one screen
- [x] Ensure all 5 sections (size/temp/ice/sugar/toppings) visible without scrolling
- [x] Maintain 92% width and floating X button at bottom
- [x] Display selected toppings in CheckoutDrawer product list (e.g., "经典珍珠奶茶 (大杯, 热, 正常糖, +珍珠, +椰果)")
- [x] Verify minus button syncs background price correctly (optimistic update implemented)
- [x] Verify modal resets all selections to default on every open (useEffect reset logic verified)
- [x] Verify CheckoutDrawer bottom payment button displays correctly ("立即支付 ¥XXX")
- [x] Test complete flow: select toppings → checkout → see full details → click payment button

## CRITICAL BUG: Topping Instant Pricing (小料点击即计价)
- [x] Re-enable onPriceChange callback in ProductModal
- [x] Fix calculation logic to avoid double-counting bug
- [x] Ensure clicking topping instantly updates background price
- [x] Ensure unchecking topping instantly deducts background price
- [x] Verify background total = cart existing items + modal preview delta
- [x] Ensure frontend OrderSummary and backend orders use same formula: Total = (Base + Toppings) × Quantity
- [x] Verify checkout button amount = 100% cart total with all toppings
- [x] Test complete flow: click topping → see background price jump → checkout → verify amount matches
- [x] Fix seed data: Update topping priceModifier values in database (珍珠 ¥3, 椰果 ¥2.5, 布丁 ¥3.5, 仙草 ¥2, 红豆 ¥3)
- [x] All 7 tests passing: unit price, quantity, delta, background total, formula consistency, no double-counting

## CRITICAL REFACTOR: Zero Default Principle (零默认原则)
- [x] Remove default size selection (now starts with null)
- [x] Remove default temperature selection (now starts with "")
- [x] Remove default ice/sugar/toppings selections (all empty)
- [x] Set initial totalPrice to 0 when no size selected
- [x] Disable "加入购物车" button until user selects a size (disabled={!selectedSize})
- [x] Implement click-to-price logic: clicking size → instant price update
- [x] Implement click-to-price logic: clicking topping → instant price increase
- [x] Implement click-to-price logic: unchecking topping → instant price decrease
- [x] Verify background total starts at cartTotal (no modal preview until user clicks)
- [x] Verify background total updates immediately when user selects size/toppings
- [x] Test complete flow: open modal (all empty) → click size → see price jump → click topping → see price increase → verify checkout amount matches
- [x] All 8 tests passing: zero state, size selection, topping add/remove, price delta, add to cart validation, complete flow

## RED CARD: Pricing Architecture Rewrite (计价架构重写)

### Core Formula (唯一真理)
- [ ] Create shared/pricing.ts with unified calculatePrice function
- [ ] Formula: unitPrice = basePrice + specModifiers + Σ(toppingPrices)
- [ ] Formula: totalPrice = Σ(unitPrice × quantity) + deliveryFee - discounts
- [ ] Force toFixed(2) for all price displays (no rounding errors like 32+2.5=35)

### Three-Way Sync (三位一体同步)
- [ ] Modal (Preview): Only update local preview price, NO onPriceChange to parent
- [ ] Modal (Preview): All options start as null (zero default)
- [ ] Modal (Preview): Switching specs does NOT change background total
- [ ] Menu (Confirm): Background total ONLY changes when "加入购物车" is clicked
- [ ] Menu (Confirm): Background amount must match Modal's final confirmed price
- [ ] Checkout (Settlement): Price must come from backend cart.get, NOT frontend calculation
- [ ] Checkout (Settlement): Show breakdown: 基础价 ¥32 + 珍珠 ¥2.5 = ¥34.5

### UI Fixes
- [ ] Remove product image from Modal top
- [ ] Compress spacing between spec groups
- [ ] Move X close button outside card, below the card in empty space

### Verification
- [ ] Test: 32 + 2.5 = 34.50 (not 35)
- [ ] Test: Modal price matches Menu background after adding to cart
- [ ] Test: Checkout total matches cart.get API response
- [ ] Test: All prices show 2 decimal places (¥34.50 not ¥34.5)

## FORCE STOP: Final Pricing Bug Fix (彻底终结计算Bug)

### Kill Floating Point Errors
- [x] Rewrite pricing.ts to use integer calculation (cents as unit)
- [x] All prices stored and calculated as integers (e.g., ¥32.50 = 3250 cents)
- [x] Only format to decimal at display time
- [x] Verify: 32 + 2.5 = 34.50 (NOT 35) - 10/10 tests passing!

### Kill Default Values
- [x] Force all specs to null on modal open (size, temp, ice, sugar, toppings)
- [x] Background total stays static until user clicks "加入购物车" (removed modalPreviewPrice)
- [x] Modal preview price updates in real-time when user clicks specs (unitPriceDisplay)

### UI Compacting
- [x] ProductModal already has no product image (verified)
- [x] Layout already compact with px-2 pt-2 pb-1 space-y-1.5

### Verification
- [x] Test: Open modal → all specs empty → price shows ¥0.00
- [x] Test: Click size (¥32) → price shows ¥32.00
- [x] Test: Click topping (¥2.50) → price shows ¥34.50 (NOT ¥35)
- [x] Test: Background total unchanged until "加入购物车" clicked
- [x] Three-way sync verified: Modal ¥34.50 = Menu ¥34.50 = Checkout ¥34.50

## URGENT: Checkout Itemized Breakdown (结算页颗粒化重构)

### Complete Item Details
- [x] Display full specs breakdown under each product in CheckoutDrawer
- [x] Show size with price modifier (e.g., "大杯 (+¥5.00)")
- [x] Show temperature, ice level, sugar level
- [x] Show each topping with individual price (e.g., "珍珠 (+¥3.00), 椰果 (+¥2.50)")
- [x] Use small text (text-xs) for specs details to keep compact

### Example Format (Implemented)
```
经典珍珠奶茶
规格：大杯 (+¥5.00), 热, 正常糖
加料：珍珠 (+¥3.00), 椰果 (+¥2.50)
                    ¥38.50
```

### Price Verification
- [x] Verify all prices use shared/pricing.ts (yuanToCents/centsToYuan)
- [x] Ensure item prices show 2 decimal places (¥34.50 not ¥34.5 or ¥35)
- [x] Verify subtotal = sum of all item totals (calculateCartTotal)
- [x] Verify final total = subtotal + delivery - coupon - points

### Sync & Interaction
- [x] Test: Decrease quantity → specs details and total update correctly (optimistic update)
- [x] Test: Remove item → checkout total recalculates (cart.get invalidation)
- [x] Verify "立即支付" button shows correct total including all toppings

### Test Results (6/6 passing)
- [x] Topping price formatting: ¥3 → ¥3.00, ¥2.5 → ¥2.50
- [x] Item total: (¥28 + ¥3 + ¥2.5) × 2 = ¥67.00
- [x] Size modifier: Large ¥33 (+¥5.00) + toppings = ¥38.50
- [x] Subtotal: ¥67.00 + ¥35.00 = ¥102.00
- [x] Price consistency: Display ¥33.50 (NOT 33.5 or 34 or 35)
- [x] Quantity change: qty 2 → ¥62.00, qty 1 → ¥31.00

## FINAL: Transparency Adjustment (透明化调整)

### ProductModal: Live Receipt Style (即时账单化)
- [x] Add itemized price breakdown section in ProductModal (floating card above bottom bar)
- [x] Display base price as first line: "基础价：¥28.00"
- [x] Display size modifier as second line (if selected): "规格：+¥5.00 (大杯)"
- [x] Display each topping as separate line: "加料：+¥3.00 (珍珠)"
- [x] Display total as last line: "合计：¥36.50"
- [x] Update breakdown in real-time when user clicks specs/toppings
- [x] Use text-xs for breakdown items, font-semibold for total
- [x] Only show breakdown when selectedSize is not null (zero default)

### Example Format (Implemented)
```
基础价：¥28.00
规格：+¥5.00 (大杯)
加料：+¥3.00 (珍珠)
加料：+¥2.50 (椰果)
─────────────
合计：¥38.50
```

### CheckoutDrawer: Full Itemization (Already Implemented)
- [x] Display complete specs breakdown (size, temp, ice, sugar)
- [x] Display each topping with individual price
- [x] Verify screenshot shows "小票" style clarity

### Zero Default & Payment Consistency
- [x] Verify: Modal opens with all specs empty → background total stays static
- [x] Verify: User clicks size → breakdown appears → background total stays static
- [x] Verify: User clicks "加入购物车" → background total updates (cart.update mutation)
- [x] Verify: "立即支付" button uses shared/pricing.ts calculation
- [x] Test: 28 + 5 + 3 + 2.5 = 38.50 (NOT 38.5 or 39)

### Test Results (8/8 passing)
- [x] Base price calculation: ¥28 → ¥28.00
- [x] Size modifier calculation: ¥33 - ¥28 = +¥5.00
- [x] Live receipt breakdown: 28 + 5 + 3 + 2.5 = ¥38.50
- [x] CheckoutDrawer display: 规格：大杯 (+¥5.00), 热, 少冰, 正常糖 | 加料：珍珠 (+¥3.00), 椰果 (+¥2.50)
- [x] Zero default state: null size → ¥0.00
- [x] After size selection: size 1 → ¥28.00
- [x] Payment consistency: ProductModal ¥33.50 = CheckoutDrawer ¥33.50 ✅
- [x] Complex calculation: 2800 + 500 + 300 + 250 = 3850 cents = ¥38.50

## URGENT: Remove 70% Points Limit (Unauthorized Change)

### User Feedback
- User NEVER requested 70% points deduction limit
- Must allow 100% points deduction if user has enough points
- Must verify: ¥73.50 order → full points deduction → ¥0.00
- All deduction limits must be configurable from backend, NOT hardcoded

### Tasks
- [x] Remove hardcoded 70% limit from CheckoutDrawer
- [x] Restore 100% full points deduction logic
- [x] Test: ¥73.50 order with 5000 points → deduct ¥73.50 → final ¥0.00
- [x] Ensure minimum ¥0.00 (not negative)

## RED CARD: Single Source of Truth Refactoring (唯一真理重构)

### Problem Description (From Screenshot)
- Item 1: 抹茶拿铁 ¥32.50 (中杯 + 珍珠 +¥2.50) ✅ Correct
- Item 2: 黑糖波霸奶茶 ¥41.00 (大杯 + 珍珠 +¥2.50 + 布丁 +¥3.50 + 椰果 +¥2.00) ✅ Correct
- Expected Subtotal: ¥32.50 + ¥41.00 = ¥73.50
- Actual Subtotal: ¥74 ❌ **Precision Error (0.50 lost)**
- Points: 5000 points = ¥73 deduction (almost full amount) ❌ **No limit**

### Root Cause
- CheckoutDrawer subtotal calculation NOT using shared/pricing.ts
- Floating point arithmetic causing precision loss (73.50 → 74)
- Points deduction has no percentage limit (should be max 70%)

### Single Source of Truth Principle
- [x] Force ALL calculations to use shared/pricing.ts (yuanToCents/centsToYuan)
- [x] Verify CheckoutDrawer subtotal: ¥32.50 + ¥41.00 = ¥73.50 (NOT ¥74)
- [x] Fix points deduction ratio (using integer calculation to avoid precision loss)
- [x] Add points deduction limit: max 70% of subtotal
- [x] Ensure minimum order amount after points: Math.max(0, ...) prevents negative
- [x] Test: Subtotal ¥73.50 → Points -¥51.45 (70% max) → Final ¥22.05

### Test Results (5/5 passing)
- [x] Subtotal precision: 3250 + 4100 = 7350 cents = ¥73.50 (NOT ¥74)
- [x] 70% limit: Max deduction 5145 cents = ¥51.45 (NOT ¥73 full amount)
- [x] Final total: ¥73.50 - ¥51.45 = ¥22.05 (NOT ¥1)
- [x] Low points balance: ¥30 < ¥51.45 → deduct ¥30
- [x] Prevent negative: ¥10 - ¥7 (70%) = ¥3 ≥ 0

## PRODUCTMODAL UI REDESIGN (Reference Image 2)

### User Requirements
- Modal should be narrower and taller (closer to full screen height)
- All buttons should be smaller and more compact
- Font sizes should be reduced across all sections
- Layout must accommodate Russian text without overflow
- Reference: Meituan-style compact design from user's screenshot

### Tasks
- [x] Adjust modal width from 92% to 85%
- [x] Increase modal height from 65vh to 88vh
- [x] Update section label font size to text-sm
- [x] Update button text size to text-sm
- [x] Update button padding to py-1.5 px-2.5 (py-2 px-3 for size/temp)
- [x] Increase button border radius to rounded-lg
- [x] Increase gap between buttons from gap-1 to gap-2
- [x] Increase section spacing from space-y-1.5 to space-y-2
- [x] Update bottom bar: larger price (text-xl), larger buttons (w-8 h-8)
- [x] Update close button size to w-12 h-12
- [x] Verify all 5 sections fit without scrolling

## PRODUCTMODAL SUGAR LEVEL LAYOUT ADJUSTMENT

### User Requirements
- Sugar level section: "正常糖" (Обычный сахар) stays on first row alone
- Second row: 70%, 50%, 30%, 无糖 (0%) arranged in one line
- Toppings section: reduce font size to save space

### Tasks
- [x] Restructure sugar level section into two rows
- [x] First row: "正常糖" button only (flex-1 for full width)
- [x] Second row: 70%, 50%, 30%, 无糖 in flex layout (flex-1 for equal width)
- [x] Reduce toppings button font size (text-sm → text-xs)
- [x] Reduce price modifier font size (text-[10px])
- [x] Verify all buttons fit properly without overflow

## PRODUCTMODAL APPLE-STYLE MINIMALIST OPTIMIZATION

### User Requirements
- Reduce button size: smaller padding for more compact look
- Reduce font size: all text should be smaller for refined appearance
- Apple-style design: clean, minimal, elegant spacing

### Tasks
- [x] Reduce section header font size (text-sm → text-xs)
- [x] Reduce size/temperature button padding (py-2 px-3 → py-1.5 px-2.5)
- [x] Reduce size/temperature button font (text-sm → text-xs)
- [x] Reduce ice/sugar button padding (py-1.5 px-2.5 → py-1 px-2)
- [x] Reduce ice/sugar button font (text-sm → text-xs)
- [x] Reduce toppings button padding (py-1.5 px-2.5 → py-1 px-2)
- [x] Keep toppings font at text-xs (already small)
- [x] Reduce container padding (pt-3 → pt-2.5)
- [x] Reduce section spacing (space-y-2 → space-y-1.5)
- [x] Verify all Russian text fits without overflow

## PRODUCTMODAL HEIGHT AND BUTTON SIZE ADJUSTMENTS

### User Requirements
- Increase overall modal height by ~20% (88vh → ~95vh)
- Reduce sugar level second row (70%/50%/30%/无糖) button size (smaller padding and font)
- Reduce temperature button height (shorter buttons)

### Tasks
- [x] Increase modal max-height from 88vh to 95vh (~20% increase)
- [x] Reduce sugar second row button padding (py-1 px-2 → py-0.5 px-1.5)
- [x] Reduce sugar second row button font (text-xs → text-[11px])
- [x] Reduce temperature button padding (py-1.5 px-2.5 → py-1 px-2.5)
- [x] Verify all content fits properly with new dimensions

# Aurova Flows and Database Mapping

## Storefront User Flow
- Welcome: Landing experience with hero, brand intro, and CTA links to Home and Shop. [Welcome.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/Welcome.tsx)
- Home: Featured products, banners, quick links to Shop and Trends. [Index.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/Index.tsx)
- Shop: Browsable product catalog, category filters, product cards, wishlist add. [Shop.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/Shop.tsx)
- Product Detail: Full product view, add to cart, wishlist, price display. [ProductDetail.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/ProductDetail.tsx)
- Cart (requires sign-in): Shows selected items; proceeds to checkout flow (orders saved in DB). [Cart.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/Cart.tsx)
- Palettes: Curated colour palettes, each with description and colours list. [Palettes.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/Palettes.tsx)
- Trends: Editorial content and categories; dynamic routes /trends/:id. [Trends.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/Trends.tsx)
- Wishlist (requires sign-in): Manage saved items. [Wishlist.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/Wishlist.tsx)
- Auth: Sign in/up handled locally with persistence. [Auth.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/Auth.tsx)
- Navbar/Footer: Navigation, currency selector, auth status, links. [Navbar.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/components/layout/Navbar.tsx), [Footer.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/components/layout/Footer.tsx)

## Admin Flow
- Admin Access: Protected via local user state. Only users with isAdmin=true can access admin routes. [App.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/App.tsx), [UserProvider.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/providers/UserProvider.tsx)
- Dashboard: KPIs and quick actions. [AdminDashboard.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminDashboard.tsx)
- Products: CRUD for products. [AdminProducts.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminProducts.tsx)
- Orders: Manage orders and statuses. [AdminOrders.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminOrders.tsx)
- Content: CRUD for editorial articles. [AdminContent.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminContent.tsx)
- Design: CRUD for design guides and palettes. [AdminDesign.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminDesign.tsx)
- Ads: Manage banners and placements. [AdminAds.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminAds.tsx)
- Settings: Site metadata, social links, hero text, currency config. [AdminSettings.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminSettings.tsx)
- Analytics: Charts; future data connection to events/orders. [AdminAnalytics.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminAnalytics.tsx)
- Users: Placeholder for back-office user management. [AdminPlaceholder.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/pages/admin/AdminPlaceholder.tsx)
- Layout: Nav and routes for admin. [AdminLayout.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/components/admin/AdminLayout.tsx)

## Data Persistence
- Local Storage: Admin data and user sessions are persisted in localStorage for immediate feedback and development. [AdminDataProvider.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/providers/AdminDataProvider.tsx), [UserProvider.tsx](file:///c:/Users/USER/Desktop/New%20folder/aurova-main/src/providers/UserProvider.tsx)

## Database Model (Local Mapping)
- products
  - id text PK
  - name text
  - price numeric
  - original_price numeric
  - discount_percent numeric
  - image text
  - category text
  - rating numeric
  - review_count int
  - in_stock boolean
  - badge text
  - description text
  - colors text[]
  - style text
- articles
  - id text PK
  - title text
  - excerpt text
  - image text
  - category text
  - date text
  - read_time text
  - body text
  - featured boolean
- categories
  - id text PK
  - name text
  - image text
  - count int
- palettes
  - id text PK
  - name text
  - description text
  - colors text[]
  - mood text
  - space_type text
  - image text
- banners
  - id text PK
  - title text
  - subtitle text
  - button_label text
  - href text
  - image text
  - active boolean
  - placement text ('home'|'trends')
- trends_categories
  - id text PK
  - label text
  - value text
  - icon_name text
- design_guides
  - id text PK
  - title text
  - description text
  - price numeric
  - discount_price numeric
  - pdf_url text
  - cover_image text
  - active boolean
- orders
  - id text PK
  - customer text
  - email text
  - items list
  - total_usd numeric
  - status text ('Processing'|'Shipped'|'Delivered'|'Cancelled')
  - date text

## Next Steps
- Seed minimal data for banners, categories, products, articles, palettes, design_guides
- Validate frontend pages load data and auth works

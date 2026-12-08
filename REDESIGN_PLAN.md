# VYRO Home Page Redesign Plan

## Executive Summary
The current VYRO project already has a well-structured Next.js 16 e-commerce frontend with most required components implemented. The task is to **refine and polish** existing components to match the premium fashion design specification rather than rebuild from scratch.

---

## Current State Analysis

### ✅ Already Implemented (Well)
| Component | File | Status |
|-----------|------|--------|
| Announcement Bar | `components/AnnouncementBar.tsx` | Exists, cycles on mobile |
| Header/Navigation | `components/Header.tsx` | Full implementation |
| Hero Section | `components/Hero.tsx` | Core layout matches spec |
| Category Strip | `components/CategoryStrip.tsx` | Full 12 categories |
| Filter Sidebar | `components/FilterSidebar.tsx` | All 7 filter groups |
| Product Grid | `components/ProductGrid.tsx` + `ProductCard.tsx` | 4-col grid, badges, wishlist, add-to-cart |
| Promo Banner | `components/PromoBanner.tsx` | Matches spec layout |
| Pagination | `components/Pagination.tsx` | Working pagination |
| Cart/Wishlist Context | `context/ShopContext.tsx` | localStorage persistence |
| Catalog Context | `context/CatalogContext.tsx` | Full filtering/sorting/pagination |
| Product Data | `data/products.ts` | 22 products with all attributes |
| Images Data | `data/images.ts` | Unsplash URLs for all assets |

### ⚠️ Needs Modification (Gap Analysis)

| Area | Current | Spec Requirement | Action |
|------|---------|------------------|--------|
| **Announcement Bar** | Cycles through 3 items (mobile-first) | Show all 3 side-by-side on desktop | Update CSS + logic |
| **Hero Images** | Unsplash placeholders | Premium VYRO fashion photography | Replace image URLs |
| **Category Images** | Unsplash placeholders | VYRO product/fashion images | Replace image URLs |
| **Product Images** | Unsplash placeholders | Realistic VYRO product images | Replace image URLs |
| **Promo Banner Image** | Unsplash placeholder | VYRO editorial photography | Replace image URL |
| **Hero Handwritten Text** | "MORE THAN CLOTHES. IT'S A MINDSET." | "MORE THAN CLOTHES.\nIT'S A MINDSET." (with underline) | Minor text fix |
| **Hero Layout** | Grid 35%/65% | Left: Text + Buttons + Metrics; Right: Large photo | Verify CSS |
| **Product Data** | 22 products | 12 specific example products listed in spec | Verify/add specific products |
| **Color Swatches** | 10 colors defined | 9 specific colors (Black, White, Grey, Beige, Green, Brown, Navy, Red, Pink) | Update COLORS array |
| **Sort Options** | 5 options (missing "Best Selling") | 6 options including "Best Selling" | Add to SORTS array |
| **Price Range Display** | Two range sliders | Single dual-handle or min/max inputs | Improve UX |

---

## Detailed Implementation Plan

### Phase 1: Asset & Data Updates (No Code Changes)
1. **Update `data/images.ts`** - Replace Unsplash URLs with actual VYRO asset paths
   - HERO_IMAGE → `/images/hero-banner.jpg` (or similar)
   - PROMO_IMAGE → `/images/promo-banner.jpg`
   - CATEGORY_IMAGES → `/images/category-{key}.jpg`
   - Product images in `data/products.ts` → `/images/product-{id}.jpg`

2. **Update `data/products.ts`**:
   - Ensure the 12 example products from spec exist with correct prices
   - Update `COLORS` array to match 9 spec colors exactly
   - Verify badges (NEW, SALE, BESTSELLER) on correct products

### Phase 2: Component Refinements

#### 2.1 AnnouncementBar.tsx
- **Desktop**: Show all 3 items simultaneously (grid 3 columns)
- **Mobile**: Keep cycling behavior
- **CSS**: Update `.announce-inner` grid for desktop

#### 2.2 Hero.tsx
- Fix handwritten marker text to match spec exactly (line breaks + underline)
- Verify image aspect ratio and sizing
- Ensure metrics display correctly (500K+, 4.8★, TRENDING)

#### 2.3 CategoryStrip.tsx
- Verify selected state styling (dark background for selected)
- Ensure images load from updated paths

#### 2.4 FilterSidebar.tsx
- Update color swatches to use new 9-color palette
- Improve price range UX (consider single dual-handle slider)
- Add "Clear All" functionality verification

#### 2.5 Collection.tsx
- Add "Best Selling" to sort dropdown
- Verify "Showing X Products" count matches filtered results
- Ensure promo banner appears after first 8 products (2 rows of 4)

#### 2.6 ProductCard.tsx
- Verify color swatches show max 3 colors with correct hex values
- Ensure badge positioning (NEW, SALE, BESTSELLER)
- Verify "ADD TO BAG" / "SOLD OUT" states

#### 2.7 PromoBanner.tsx
- Verify handwritten text "BE BOLD.\nBE YOU." with rotation
- Ensure image spans full width of product grid

#### 2.8 Pagination.tsx
- Verify shows: Prev, 1, 2, 3, 4, 5, …, 12, Next
- Ensure actual product switching works

### Phase 3: Global CSS Refinements (`app/globals.css`)
- Fine-tune spacing, typography, shadows to feel "premium"
- Verify responsive breakpoints (1100px, 820px, 340px)
- Ensure consistent border radius, card shadows
- Verify hero min-height and aspect ratios

### Phase 4: Testing & Verification
1. Start dev server: `npm run dev`
2. Visual inspection: Desktop (1440px), Tablet (1100px), Mobile (375px)
3. Functional testing:
   - Category selection filters products
   - All filter groups work
   - Price range filters
   - Sort changes order
   - Pagination changes products
   - Wishlist toggle updates badge
   - Add to cart updates badge
   - Product click navigates to `/product/:id`
   - Search interaction
   - Mobile nav drawer
   - Mobile filter drawer
4. Build verification: `npm run build` and `npm run typecheck`

---

## Files to Modify

| Priority | File | Changes |
|----------|------|---------|
| High | `data/images.ts` | Replace all image URLs with local asset paths |
| High | `data/products.ts` | Update COLORS array, verify 12 example products |
| High | `components/AnnouncementBar.tsx` | Desktop 3-column layout |
| High | `components/Hero.tsx` | Fix marker text, verify layout |
| Medium | `components/CategoryStrip.tsx` | Verify selected state |
| Medium | `components/FilterSidebar.tsx` | Update colors, improve price range |
| Medium | `components/Collection.tsx` | Add "Best Selling" sort |
| Medium | `components/PromoBanner.tsx` | Verify marker text |
| Medium | `components/ProductCard.tsx` | Verify color swatches, badges |
| Low | `app/globals.css` | Premium polish, spacing, responsive |
| Low | `components/Pagination.tsx` | Verify page count logic |

---

## New Files Needed (If Any)
- **None expected** - All components exist, just need refinement
- **Potential**: Local image assets in `/public/images/` (if not using Unsplash)

---

## Dependencies
- No new npm packages needed
- Existing: `lucide-react`, `next@16`, `react@19`

---

## Success Criteria
1. ✅ Visual match to design spec (announcement bar, hero, category strip, filters, product grid, promo, pagination)
2. ✅ All interactions functional (filter, sort, paginate, wishlist, cart, navigation)
3. ✅ Responsive: Desktop ≥1100px, Tablet 820-1100px, Mobile ≤820px
3. ✅ No console errors, successful build
4. ✅ Premium fashion e-commerce feel (not template-like)
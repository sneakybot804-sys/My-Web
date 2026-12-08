# VYRO Admin Add Product Page Redesign - Implementation Plan

## Current State Analysis
- **Page**: `app/admin/products/new/page.tsx` - Page wrapper with header (back link + title)
- **Form**: `app/admin/products/new/CreateProductForm.tsx` - 920 lines, single-column vertical layout
- **Form CSS**: `app/admin/products/new/CreateProductForm.module.css` - 860 lines
- **Page CSS**: `app/admin/products/new/CreateProductPage.module.css` - 104 lines

## Design Requirements
- **Two-column layout** (desktop ≥1024px):
  - **Left column (65%)**: Basic Information, Pricing, Variants & Inventory
  - **Right column (35%)**: Product Images, SEO, Publish Settings
- **Bottom action bar**: Cancel, Save Draft, Publish Product (sticky on mobile)
- **Color theme**: #080808 background, #111111 cards, #1A1A1A secondary, #FF6B00 accent
- **Responsive breakpoints**: Desktop (≥1024px), Tablet (768-1023px), Mobile (<768px)

## Implementation Strategy

### Phase 1: Update Page Layout (CreateProductPage.module.css)
- Change `.main` from single card to two-column grid layout
- Add sticky bottom action bar
- Update responsive breakpoints

### Phase 2: Restructure CreateProductForm.tsx
- Split form sections into two column groups:
  - **Left Column Sections**: Basic Information, Pricing, Variants & Inventory
  - **Right Column Sections**: Product Images, SEO, Publish Settings (Status & Actions → Publish Settings)
- Remove the bottom actions from the form (move to page-level sticky bar)
- Keep all existing functionality: validation, variant handling, price calculation, image upload

### Phase 3: Update CreateProductForm.module.css
- Update section styling for card-based layout
- Add two-column form layout styles
- Style the publish settings section (formerly Status & Actions)
- Add responsive styles for tablet/mobile stacking

### Phase 4: Verification
- Run `npm run typecheck` - ensure TypeScript passes
- Run `npm run build` - ensure production build passes
- Manual testing of all functionality

## File Changes Summary

### Modified Files:
1. `app/admin/products/new/CreateProductPage.module.css` - Two-column grid layout, sticky action bar
2. `app/admin/products/new/CreateProductForm.tsx` - Split into left/right column sections, remove bottom actions
3. `app/admin/products/new/CreateProductForm.module.css` - Card styles, responsive grid, publish settings styling

### Preserved Functionality:
- ✅ All react-hook-form validation with zod
- ✅ Variant handling (add/remove, SKU generation)
- ✅ Price calculation (auto-discount)
- ✅ Image management (add/remove, primary selection, alt text)
- ✅ SEO fields (basic + advanced)
- ✅ API contract (payload structure unchanged)
- ✅ Prisma schema compatibility
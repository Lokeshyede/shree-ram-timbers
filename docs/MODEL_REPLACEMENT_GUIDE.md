# Replacing Demo Models, Photography & Contact Configuration

This guide explains how to update **SHREERAM TIMBERS** from conceptual procedural models and demonstration placeholders to your confirmed business inventory, Blender `.glb` assets, yard photography, and official contact channels.

---

## 1. Replacing Procedural 3D Models with Blender `.glb` Assets

Every product entry in `src/data/products.ts` supports an optional `glbPath` property and loads through `src/models/GLBModelWrapper.tsx`.

1. Export your product model from Blender as a **binary glTF (`.glb`)** with:
   - Applied transforms (`Ctrl+A` → All Transforms)
   - Origin centered on the floor plane (`Y = 0` at bottom of furniture legs)
   - Embedded PBR textures (Base Color, Roughness, Normal) compressed (e.g. Draco or WebP/JPEG textures under 2048px)
2. Place the `.glb` file inside `public/models/` (for example: `public/models/sovereign-table.glb`).
3. Open `src/data/products.ts` and add `glbPath` to the corresponding product:
   ```ts
   {
     id: 'prod-dining-table',
     slug: 'kaveri-solid-timber-dining-table',
     name: 'Sovereign Plank Dining Table',
     glbPath: '/models/sovereign-table.glb',
     ...
   }
   ```
4. If the `.glb` file fails to load or is removed, `GLBModelWrapper` automatically falls back to the procedural beveled Three.js model without crashing.

### Multi-Part Scroll Assembly Replacement
For the scroll-driven disassembly/assembly chapters (`src/models/WoodenTable.tsx`, `WoodenChair.tsx`, `WoodenDoor.tsx`, `WoodenBed.tsx`, `WoodenWardrobe.tsx`):
- Export individual named meshes in Blender (`Leg_FL`, `Leg_FR`, `TopPlank_0`, `DoorLeaf`, etc.).
- Load via `useGLTF('/models/table-parts.glb')` and bind `nodes.Leg_FL` directly to the animation stage refs in `applyTransforms()`.

---

## 2. Confirming Timber Species & Specifications

Open `src/config/timberConfig.ts` to:
- Add, remove, or rename species (`Teak`, `Sal`, `Pine`, `Hardwood`, `Softwood`).
- Adjust `baseColor`, `grainColor`, `sapwoodColor`, `roughness`, `summary`, and `sampleNotes`.
- Set `isSampleCategory: false` once yard availability is finalized, and update `src/components/sections/TimberCollectionSection.tsx` badge copy accordingly.

---

## 3. Adding Official Business Contact Information

Open `src/config/businessConfig.ts`:
```ts
export const businessConfig: BusinessConfig = {
  brandName: 'SHREERAM TIMBERS',
  tagline: 'Premium Timber. Timeless Craftsmanship.',
  phone: '+91 ...',
  whatsappNumber: '91...',
  email: 'sales@...',
  address: '...',
  googleMapsUrl: 'https://maps.google.com/?q=...',
  googleMapsEmbedUrl: '',
  quoteWebhookUrl: '',
};
```
Any empty string (`''`) remains automatically hidden from the Contact section so no fabricated or placeholder contact info is ever shown.

---

## 4. Replacing Gallery & Product Previews with Real Photography

- Replace the SVG demonstration cards in `src/components/products/ProductCard.tsx` and `src/components/sections/GallerySection.tsx` by adding an `imageUrl` property to `ProductItem` / `GalleryItem` (`src/data/products.ts`, `src/data/gallery.ts`) and storing compressed `.webp` / `.jpg` images inside `public/images/`.

# Project memory

## Product intent & audience

- ArrowFin: cinematic credit card discovery platform for Indian banks/credit cards.
- Journey: landing → 3D bank carousel → bank's card collection → card detail via signature "thought cloud" → compare up to 3 cards → info sections (Why ArrowFin, How It Works, FAQs, Footer).
- Audience: consumers researching premium credit cards; experience should feel like a luxury fintech showroom.
- Comparison limited to 3 cards with add/remove support.
- ArrowFin business info (contact, services, policies) comes from an uploaded PDF; must not invent addresses, numbers, ratings, or claims.
- Card data accuracy rule: never fabricate fees, rewards, cashback, eligibility, or benefits; show "Information not available" when unverified.

## Brand personality & voice

- Premium, cinematic, international-fintech tone; elegant and trustworthy, not playful or cartoonish.
- Thought cloud is the signature interaction — must feel organic and sophisticated, not like a speech bubble.

## Visual design & UX direction

- Dark premium theme with glassmorphism (frosted translucent panels, soft white glow, soft shadows, subtle reflections).
- Horizontal curved 3D bank carousel: center panel larger, side panels perspective-rotated, drag/wheel/touch/arrow navigation, click-to-select with smooth snapping and center transition.
- 3D floating credit cards with metallic reflections, pointer-based tilt on hover, subtle rotation and elevation.
- Thought cloud: translucent frosted organic silhouette, floating particles, smooth expansion, progressive content reveal; interactive benefit categories (cashback, rewards, dining, travel, lounge, fuel, movies, welcome, fees, eligibility, etc.).
- Navigation: back button from card collection to carousel; close cloud / back to collection / explore another card actions in cloud.
- Responsive: full 3D on desktop, touch-friendly on tablet, swipe carousel and scaled cloud on mobile with no horizontal overflow.

## Decisions, constraints & rationale

- Stack: Vite + React 18, TypeScript, Tailwind, lucide-react icons, Framer Motion, React Three Fiber (React-18-compatible versions were pinned since latest 3D packages expect React 19).
- CSS 3D transforms for carousel/cards; Three.js/R3F only where beneficial, kept light for performance.
- Data architecture: banks/cards in `src/data/` with typed interfaces in `src/types/`; extensible bank/card data structures; UI components separated from data.
- Carousel logic isolated in `src/hooks/useCarousel`.
- No empty click handlers; all interactions functional (bank selection filters cards, tabs switch content, comparison add/remove).
- Build constraints hit: older TS target lacking `replaceAll` — use compatible string replacement.
- Phase order for building: landing + carousel → card showcase → thought cloud → comparison/info sections.

## Open questions & assumptions

- Card benefit data for many banks is unverified; expanded card list beyond the four example banks uses placeholder-safe "Information not available" until verified data is supplied.
- ArrowFin PDF details (contact, services, policy text) are assumed current; footer relies on those values.
- Advanced filtering (phase 4) exists but scope/details beyond comparison are loosely defined.
- Three.js usage is minimal; whether cards should be full R3F scenes vs CSS 3D is still flexible based on performance.
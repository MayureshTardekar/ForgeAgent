
# Full Stack Animation Overhaul -- Landing Page

## Overview

Landing page ko Awwwards-level experience mein transform karna using all 4 libraries: **GSAP ScrollTrigger**, **Framer Motion**, **Three.js** (via React Three Fiber), and **Lenis** smooth scrolling.

## New Dependencies

| Package | Version | Purpose | Size |
|---------|---------|---------|------|
| `gsap` | `^3.12.0` | ScrollTrigger animations | ~60KB |
| `@studio-freight/lenis` | `^1.0.42` | Smooth scrolling | ~15KB |
| `framer-motion` | `^11.0.0` | React component animations | ~40KB |
| `three` | `^0.160.0` | 3D rendering engine | ~150KB |
| `@react-three/fiber` | `^8.18.0` | React wrapper for Three.js | ~30KB |
| `@react-three/drei` | `^9.122.0` | Three.js helpers (Float, Stars, etc.) | ~20KB |

**Total added: ~315KB** (gzipped ~100KB)

---

## Implementation Plan

### Step 1: Install Dependencies + Lenis Provider

- Install all 6 packages
- Create `src/components/providers/SmoothScrollProvider.tsx` -- wraps the landing page with Lenis for buttery smooth scrolling
- Lenis will only apply to the landing page (not dashboard) via a wrapper in `Index.tsx`

### Step 2: Three.js Hero Scene (`src/components/landing/HeroScene.tsx`)

- Create a 3D floating sphere/globe with animated particles using React Three Fiber
- Wireframe icosahedron geometry slowly rotating
- Floating particles (Stars from drei) in the background
- Soft glow effect matching `--primary` color
- Wrapped in `<Canvas>` with `<Suspense>` fallback
- Responsive: hidden on mobile (`md:block`), half the hero width on desktop

### Step 3: Redesign Hero.tsx

- Split into two columns: left = text content, right = 3D scene
- Framer Motion `motion.div` for text entrance animations (staggered fade-up)
- Badge, heading, subheading, and buttons each animate in sequence with 0.15s delay
- Stats row uses Framer Motion `useInView` for scroll-triggered counter animation
- GSAP parallax on the background blur circles

### Step 4: Redesign Features.tsx with GSAP ScrollTrigger

- Each feature card gets a GSAP ScrollTrigger animation:
  - Cards stagger in from bottom with opacity + y-transform
  - `start: "top 85%"` trigger point
  - Icon scales up on scroll into view
- Section heading gets a horizontal line-reveal animation
- Cards use Framer Motion `whileHover` for lift + shadow effect

### Step 5: Redesign CTA.tsx

- Framer Motion `motion.div` with scroll-triggered entrance
- Background gradient gets GSAP-powered subtle color shift animation
- Benefits list items stagger in from left
- CTA button gets a magnetic hover effect (follows cursor slightly)

### Step 6: Redesign Footer.tsx

- Subtle fade-in on scroll using Framer Motion `useInView`
- Social icons get staggered scale-in animation
- Light parallax effect on the border line

### Step 7: Add GSAP ScrollTrigger Setup

- Create `src/hooks/useGsapScrollTrigger.ts` -- reusable hook that registers ScrollTrigger plugin and handles cleanup
- Will integrate with Lenis for synchronized smooth scroll + scroll-triggered animations

### Step 8: Global CSS Additions

- Add `html.lenis` smooth scroll styles to `index.css`
- Add custom cursor glow effect (optional, CSS only)

---

## File Changes Summary

| File | Action | What |
|------|--------|------|
| `package.json` | Edit | Add 6 new dependencies |
| `src/components/providers/SmoothScrollProvider.tsx` | Create | Lenis wrapper component |
| `src/components/landing/HeroScene.tsx` | Create | Three.js 3D scene |
| `src/hooks/useGsapScrollTrigger.ts` | Create | GSAP ScrollTrigger hook |
| `src/pages/Index.tsx` | Edit | Wrap with SmoothScrollProvider |
| `src/components/landing/Hero.tsx` | Edit | Two-column layout + Framer Motion + 3D scene |
| `src/components/landing/Features.tsx` | Edit | GSAP ScrollTrigger card animations |
| `src/components/landing/CTA.tsx` | Edit | Framer Motion scroll animations |
| `src/components/landing/Footer.tsx` | Edit | Subtle fade-in animations |
| `src/index.css` | Edit | Lenis smooth scroll styles |

---

## Technical Notes

- **React Three Fiber v8** (not v9) required for React 18 compatibility
- **drei v9** (not v10+) for same reason
- Lenis only wraps landing page -- dashboard keeps native scroll for form usability
- GSAP ScrollTrigger `scrollerProxy` connected to Lenis for synchronized behavior
- All 3D elements lazy-loaded with `React.lazy` + `Suspense` to not block initial paint
- Mobile: 3D scene hidden, only Framer Motion + scroll animations active

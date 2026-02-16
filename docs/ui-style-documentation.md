# UI Style Documentation — Workflow Builder Client

> **Tujuan**: Dokumentasi lengkap semua style UI yang digunakan saat ini di Landing Page, Dashboard Admin, Dashboard User, dan Auth Pages. Siap digunakan sebagai referensi migrasi ke full SCSS.

---

## Daftar Isi

1. [Tech Stack & Konfigurasi](#1-tech-stack--konfigurasi)
2. [Color System (Palette)](#2-color-system-palette)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Breakpoints (Responsive)](#5-breakpoints-responsive)
6. [Border & Border Radius](#6-border--border-radius)
7. [Shadow System](#7-shadow-system)
8. [Backdrop & Glassmorphism](#8-backdrop--glassmorphism)
9. [Background Effects](#9-background-effects)
10. [Animation & Transitions](#10-animation--transitions)
11. [Scrollbar Styles](#11-scrollbar-styles)
12. [Component Variants (Design Tokens)](#12-component-variants-design-tokens)
13. [Page-Specific Patterns](#13-page-specific-patterns)
14. [Icon System](#14-icon-system)

---

## 1. Tech Stack & Konfigurasi

| Item              | Detail                         |
|-------------------|--------------------------------|
| Framework         | Next.js 16.1.6                 |
| CSS Framework     | Tailwind CSS v4                |
| Font              | **Inter** (Google Fonts)       |
| Icon Library      | Lucide React v0.563            |
| Chart Library     | Recharts v3.7                  |
| Flow Editor       | React Flow v11.11              |
| Utility Merger    | `tailwind-merge` v3.4 + `clsx` |

**File CSS global:** `src/app/globals.css`
**Font loading:** `layout.tsx` → `Inter({ subsets: ['latin'] })`

---

## 2. Color System (Palette)

### 2.1 Base / Neutral (Slate)

Warna utama seluruh UI menggunakan skala **Slate** dari Tailwind:

| Token SCSS           | Hex / RGBA                | Penggunaan                            |
|----------------------|---------------------------|---------------------------------------|
| `$slate-50`          | `#f8fafc`                | Hover text (controls, icon bright)     |
| `$slate-100`         | `#f1f5f9`                | Heading utama (text-slate-100)         |
| `$slate-200`         | `#e2e8f0`                | Body text, nama user, heading section  |
| `$slate-300`         | `#cbd5e1`                | Nav link, secondary text               |
| `$slate-400`         | `#94a3b8`                | Subtitle, muted text, icon default     |
| `$slate-500`         | `#64748b`                | Placeholder, label kecil, timestamp    |
| `$slate-600`         | `#475569`                | Scrollbar hover, muted icon            |
| `$slate-700`         | `#334155`                | Border, skeleton bg, divider           |
| `$slate-800`         | `#1e293b`                | Surface bg, sidebar group, card hover  |
| `$slate-900`         | `#0f172a`                | Card bg, sidebar bg, panel bg          |
| `$slate-950`         | `#020617`                | **Page background utama**              |

### 2.2 Primary (Blue)

| Token SCSS           | Hex / RGBA                        | Penggunaan                          |
|----------------------|-----------------------------------|-------------------------------------|
| `$blue-400`          | `#60a5fa`                        | Active nav icon, link hover          |
| `$blue-500`          | `#3b82f6`                        | **Primary brand**, accent, focus ring|
| `$blue-600`          | `#2563eb`                        | **Primary button bg**, sidebar icon  |
| `$blue-600/20`       | `rgba(37,99,235,0.2)`            | Logo bg, avatar bg                   |
| `$blue-500/10`       | `rgba(59,130,246,0.1)`           | Active sidebar item bg               |
| `$blue-500/20`       | `rgba(59,130,246,0.2)`           | Badge bg, button shadow, glow        |
| `$blue-500/25`       | `rgba(59,130,246,0.25)`          | CTA button shadow                    |
| `$blue-500/30`       | `rgba(59,130,246,0.3)`           | Badge pill border, hover card border |
| `$blue-500/50`       | `rgba(59,130,246,0.5)`           | Focus border, ring, logo ring        |
| `$blue-900/10`       | `rgba(30,58,138,0.1)`           | Radial bg gradient stop              |
| `$blue-900/20`       | `rgba(30,58,138,0.2)`           | Radial bg gradient stop              |

### 2.3 Accent Colors

| Token SCSS           | Hex                         | Penggunaan                    |
|----------------------|-----------------------------|-------------------------------|
| `$purple-400`        | `#a78bfa`                  | Section heading gradient       |
| `$purple-500`        | `#8b5cf6`                  | Chart color, gradient, badge   |
| `$purple-500/20`     | `rgba(139,92,246,0.2)`     | Role badge bg (ADMIN)          |
| `$purple-500/30`     | `rgba(139,92,246,0.3)`     | Role badge border              |
| `$purple-600/10`     | `rgba(124,58,237,0.1)`     | Auth bg blob                   |
| `$cyan-500`          | `#06b6d4`                  | Hero glow gradient stop        |

### 2.4 Semantic Colors

| Semantic   | Color     | Hex       | Penggunaan                               |
|------------|-----------|-----------|------------------------------------------|
| **Success**| Green-400 | `#4ade80` | Status badge text, trend up indicator     |
| **Success**| Green-500 | `#10b981` | Chart area, positive trend color          |
| **Warning**| Yellow-400| `#facc15` | Alert icon, sample data badge             |
| **Warning**| Amber-400 | `#fbbf24` | Role badge (EXECUTOR)                     |
| **Warning**| Amber-500 | `#f59e0b` | Chart color                               |
| **Error**  | Red-400   | `#f87171` | Error text, negative trend                |
| **Error**  | Red-500   | `#ef4444` | Error badge, chart color, negative trend  |
| **Info**   | Blue-400  | `#60a5fa` | Info notification icon                    |

### 2.5 White / Transparent Borders

| Token SCSS              | Value                           | Penggunaan                   |
|-------------------------|---------------------------------|------------------------------|
| `$border-subtle`        | `rgba(255,255,255,0.05)`       | Section border, divider       |
| `$border-default`       | `rgba(255,255,255,0.1)`        | **Card, modal, sidebar border**|
| `$bg-hover-subtle`      | `rgba(255,255,255,0.05)`       | Hover bg (buttons, rows)      |
| `$bg-hover-medium`      | `rgba(255,255,255,0.1)`        | Active state bg               |

---

## 3. Typography

### 3.1 Font Family

```scss
$font-primary: 'Inter', sans-serif;
$font-mono: ui-monospace, 'Geist Mono', monospace;
$font-fallback: Arial, Helvetica, sans-serif; // globals.css body
```

### 3.2 Font Sizes

| Token                | Tailwind Class | CSS Value  | Penggunaan                                |
|----------------------|----------------|-----------|-------------------------------------------|
| `$text-xs`           | `text-xs`      | `0.75rem` | Label, badge, timestamp, muted info       |
| `$text-[10px]`       | `text-[10px]`  | `10px`    | Role badge, notification badge, micro text|
| `$text-sm`           | `text-sm`      | `0.875rem`| Nav link, body text, input, dropdown item |
| `$text-base`         | `text-base`    | `1rem`    | Mobile nav link, body                     |
| `$text-lg`           | `text-lg`      | `1.125rem`| Card heading, sidebar brand, modal title  |
| `$text-xl`           | `text-xl`      | `1.25rem` | Step title (How it Works)                 |
| `$text-2xl`          | `text-2xl`     | `1.5rem`  | Page title, KPI value, auth heading       |
| `$text-3xl`          | `text-3xl`     | `1.875rem`| Section heading (landing)                 |
| `$text-4xl`          | `text-4xl`     | `2.25rem` | Hero heading (sm, section heading md)     |
| `$text-5xl`          | `text-5xl`     | `3rem`    | Hero heading (sm breakpoint)              |
| `$text-7xl`          | `text-7xl`     | `4.5rem`  | Hero heading (lg breakpoint)              |

### 3.3 Font Weights

| Token               | Tailwind Class  | Value | Penggunaan                        |
|----------------------|-----------------|-------|-----------------------------------|
| `$font-normal`       | (default)       | 400   | Body text                         |
| `$font-medium`       | `font-medium`   | 500   | Nav link, button, input label     |
| `$font-semibold`     | `font-semibold` | 600   | Card title, feature heading       |
| `$font-bold`         | `font-bold`     | 700   | Page title, KPI value, CTA heading|
| `$font-black`        | `font-black`    | 900   | Step number badge                 |

### 3.4 Text Features

```scss
// Gradient text (Landing Page headings)
.gradient-text-hero {
  background: linear-gradient(to bottom right, #ffffff, #ffffff, $slate-400);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.gradient-text-section {
  background: linear-gradient(to right, $blue-400, $purple-400);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

// Tracking
$tracking-tight: -0.025em;   // Heading, brand name
$tracking-wider: 0.05em;     // Uppercase label, sidebar group
```

---

## 4. Spacing & Layout

### 4.1 Container

```scss
$container-max: 80rem;         // max-w-7xl (1280px) — Landing, Admin
$container-dashboard: 72rem;    // max-w-6xl (1152px) — Dashboard
$container-auth: 28rem;         // max-w-md (448px) — Auth form
$container-admin-max: 100rem;   // max-w-[1600px] — Admin page content
```

### 4.2 Padding Responsif

```scss
// Container horizontal padding
$px-mobile: 1rem;      // px-4
$px-tablet: 1.5rem;    // sm:px-6
$px-desktop: 2rem;     // lg:px-8

// Section vertical padding
$section-py: 6rem;     // py-24

// Card padding
$card-padding: 1.5rem; // p-6
$card-padding-sm: 1.25rem; // p-5 (KPI)
```

### 4.3 Spacing Scale Penting

| Token    | Tailwind | Value    | Penggunaan                           |
|----------|----------|----------|--------------------------------------|
| `1px`    | `px`     | `1px`    | Top accent line (CTA card)           |
| `0.125rem`| `0.5`   | `2px`    | Gap (controls)                       |
| `0.25rem`| `1`      | `4px`    | Small gap, border radius small       |
| `0.5rem` | `2`      | `8px`    | Paragraph gap, control padding       |
| `0.75rem`| `3`      | `12px`   | Logo icon padding, nav gap           |
| `1rem`   | `4`      | `16px`   | Card gap, sidebar nav gap            |
| `1.5rem` | `6`      | `24px`   | Card padding, chart section mb       |
| `2rem`   | `8`      | `32px`   | Section gap, main padding            |
| `3rem`   | `12`     | `48px`   | Footer py                            |
| `4rem`   | `16`     | `64px`   | Empty state py                       |
| `6rem`   | `24`     | `96px`   | Section py (landing)                 |
| `8rem`   | `32`     | `128px`  | Hero section mb (lg)                 |

### 4.4 Height Tokens

```scss
$navbar-height: 4rem;      // h-16 (64px)
$sidebar-width: 16rem;     // w-64 (256px)
$input-height: 2.5rem;     // h-10 (40px)
$button-height-sm: 2rem;   // h-8
$button-height-md: 2.5rem; // h-10
$button-height-lg: 3rem;   // h-12
$avatar-size: 2.25rem;     // w-9 h-9 (36px)
$logo-icon-size: 2rem;     // w-8 h-8 (32px)
```

---

## 5. Breakpoints (Responsive)

| Token     | Tailwind | Min-Width | Penggunaan                        |
|-----------|----------|-----------|-----------------------------------|
| `sm`      | `sm:`    | `640px`   | 2-col grid, show brand text       |
| `md`      | `md:`    | `768px`   | Show desktop nav, hide mobile     |
| `lg`      | `lg:`    | `1024px`  | 3-col grid, 2-col hero            |
| `xl`      | `xl:`    | `1280px`  | 6-col KPI grid                    |

---

## 6. Border & Border Radius

### 6.1 Border Radius

| Token SCSS          | Tailwind         | Value    | Penggunaan                    |
|---------------------|------------------|----------|-------------------------------|
| `$radius-sm`        | `rounded`        | `4px`    | Control button                |
| `$radius-md`        | `rounded-md`     | `6px`    | Mobile menu button            |
| `$radius-lg`        | `rounded-lg`     | `8px`    | **Button, input, card inner** |
| `$radius-xl`        | `rounded-xl`     | `12px`   | **Card, modal, dropdown**     |
| `$radius-2xl`       | `rounded-2xl`    | `16px`   | Preview section, hero glow    |
| `$radius-full`      | `rounded-full`   | `9999px` | Badge pill, avatar, scrollbar |

### 6.2 Border Width & Color

```scss
$border-width: 1px;
$border-color: rgba(255, 255, 255, 0.1);     // border-white/10
$border-color-subtle: rgba(255, 255, 255, 0.05); // border-white/[0.05]
$border-sidebar: rgba(255, 255, 255, 0.1);
$border-dashed-color: $slate-800;              // Empty state
```

---

## 7. Shadow System

| Token SCSS               | Value                                                        | Penggunaan               |
|--------------------------|--------------------------------------------------------------|--------------------------|
| `$shadow-lg`             | `0 10px 15px -3px rgba(0,0,0,0.1)`                         | Card default              |
| `$shadow-xl`             | `0 20px 25px -5px rgba(0,0,0,0.1)`                         | Step icon, notification   |
| `$shadow-2xl`            | `0 25px 50px -12px rgba(0,0,0,0.25)`                       | **Card glass, modal, hero**|
| `$shadow-blue`           | `0 10px 15px -3px rgba(59,130,246,0.2)`                    | Primary button, CTA       |
| `$shadow-blue-lg`        | `0 20px 25px -5px rgba(59,130,246,0.25)`                   | Hero CTA button           |
| `$shadow-blue-node`      | `0 10px 15px -3px rgba(59,130,246,0.1)`                    | Workflow node (blue)      |
| `$shadow-purple-node`    | `0 10px 15px -3px rgba(139,92,246,0.1)`                    | Workflow node (purple)    |
| `$shadow-black-dropdown` | `0 25px 50px -12px rgba(0,0,0,0.5)`                        | Dropdown, popover         |
| `$shadow-active-sidebar` | `0 0 10px rgba(59,130,246,0.6)`                             | Active sidebar indicator  |

---

## 8. Backdrop & Glassmorphism

Glassmorphism merupakan pattern utama di seluruh UI:

```scss
// Card Glass
.card-glass {
  background: rgba(15, 23, 42, 0.4);   // slate-900/40
  backdrop-filter: blur(24px);          // backdrop-blur-xl
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

// Navbar (saat scroll)
.navbar-scrolled {
  background: rgba(2, 6, 23, 0.8);     // slate-950/80
  backdrop-filter: blur(12px);          // backdrop-blur-md
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

// Admin Header
.admin-header {
  background: rgba(2, 6, 23, 0.5);     // slate-950/50
  backdrop-filter: blur(12px);
}

// Dashboard Header
.dashboard-header {
  background: rgba(2, 6, 23, 0.8);     // slate-950/80
  backdrop-filter: blur(24px);          // backdrop-blur-xl
}

// Mobile Menu
.mobile-menu {
  background: rgba(2, 6, 23, 0.95);    // slate-950/95
  backdrop-filter: blur(24px);
}

// Modal Backdrop
.modal-backdrop {
  background: rgba(2, 6, 23, 0.6);     // slate-950/60
  backdrop-filter: blur(4px);           // backdrop-blur-sm
}

// Button Glass Variant
.btn-glass {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(16px);          // backdrop-blur-lg
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

---

## 9. Background Effects

### 9.1 Radial Gradients (Page Background)

```scss
// Landing Page — bg di belakang page
.landing-bg {
  background: radial-gradient(
    ellipse at top,
    rgba(30, 58, 138, 0.2),  // blue-900/20
    #020617,                  // slate-950
    #020617
  );
}

// Admin Layout — main content area
.admin-main-bg {
  background: radial-gradient(
    ellipse at top right,
    rgba(30, 58, 138, 0.1),  // blue-900/10
    #020617,
    #020617
  );
}

// Auth Layout
.auth-bg {
  background: radial-gradient(
    circle at center,
    rgba(30, 58, 138, 0.2),
    #020617,
    #020617
  );
}
```

### 9.2 Glow Blobs

```scss
// Hero glow (animated)
.hero-glow {
  background: linear-gradient(to right, $blue-500, $cyan-500);
  border-radius: 16px;
  filter: blur(32px);                // blur-2xl
  opacity: 0.2;
  animation: pulse 2s ease-in-out infinite;
}

// Auth page blob (blue, top-left)
.auth-blob-blue {
  width: 50%;
  height: 50%;
  background: rgba(37, 99, 235, 0.1); // blue-600/10
  border-radius: 50%;
  filter: blur(120px);
  animation: pulse 2s ease-in-out infinite;
}

// Auth page blob (purple, bottom-right)
.auth-blob-purple {
  width: 50%;
  height: 50%;
  background: rgba(124, 58, 237, 0.1); // purple-600/10
  border-radius: 50%;
  filter: blur(120px);
  animation: pulse 2s ease-in-out infinite;
}

// CTA Section glow
.cta-glow {
  width: 300px;
  height: 300px;
  background: rgba(59, 130, 246, 0.2);
  border-radius: 50%;
  filter: blur(100px);
}

// CTA top accent line
.cta-accent-line {
  height: 1px;
  background: linear-gradient(to right, $blue-500, $purple-500, $blue-500);
}
```

### 9.3 Section Backgrounds

```scss
// "How it Works" section
.section-tinted {
  background: rgba(15, 23, 42, 0.3);  // slate-900/30
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(4px);
}

// "Workflow Preview" section
.section-dark-tinted {
  background: rgba(2, 6, 23, 0.2);    // slate-900/20
}
```

---

## 10. Animation & Transitions

### 10.1 Transitions

```scss
$transition-colors: color 200ms, background-color 200ms, border-color 200ms;
$transition-all: all 200ms;
$transition-all-300: all 300ms;
$transition-transform: transform 200ms;
$transition-opacity: opacity 200ms;

// Used on:
// - Button: transition-all + active:scale-[0.98]
// - Card hover: transition-all duration-300
// - Nav links: transition-colors
// - Sidebar items: transition-all duration-200
// - Icons: transition-transform (scale-110 on hover)
```

### 10.2 Animations

```scss
// Animate pulse (Tailwind built-in)
// Used on: hero badge dot, hero glow, auth blobs, system status
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

// Animate ping (Tailwind built-in)
// Used on: system operational status
@keyframes ping {
  75%, 100% { transform: scale(2); opacity: 0; }
}

// Animate spin (Tailwind built-in)
// Used on: button loading state
@keyframes spin {
  to { transform: rotate(360deg); }
}

// Slide-in animation (dropdown/popover)
// Used on: profile dropdown, notification popover
// class: animate-in fade-in slide-in-from-top-2 duration-200
```

### 10.3 Hover Effects

```scss
// Card lift
.card-hover {
  &:hover {
    transform: translateY(-4px);        // hover:-translate-y-1
    border-color: rgba(59, 130, 246, 0.3);
  }
}

// Button press
.btn-press {
  &:active {
    transform: scale(0.98);
  }
}

// Arrow slide
.arrow-hover {
  .icon {
    transition: transform 200ms;
  }
  &:hover .icon {
    transform: translateX(4px);         // group-hover:translate-x-1
  }
}

// Icon scale
.icon-grow {
  &:hover .icon {
    transform: scale(1.1);
  }
}
```

---

## 11. Scrollbar Styles

```scss
// Global scrollbar
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background-color: rgba(51, 65, 85, 0.5); // slate-700/50
  border-radius: 9999px;
  border: 2px solid transparent;
  background-clip: content-box;
}
::-webkit-scrollbar-thumb:hover {
  background-color: rgba(71, 85, 105, 0.8); // slate-600/80
}
::-webkit-scrollbar-corner {
  background: transparent;
}

// Custom scrollbar (utility class)
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(51, 65, 85, 0.5);
  border-radius: 9999px;
}
```

---

## 12. Component Variants (Design Tokens)

### 12.1 Button

```scss
// Base
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;              // rounded-lg
  font-weight: 500;                // font-medium
  transition: all 200ms;
  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px $blue-500;
  }
  &:disabled {
    pointer-events: none;
    opacity: 0.5;
  }
  &:active {
    transform: scale(0.98);
  }
}

// Variants
.btn-primary {
  background: $blue-600;
  color: white;
  box-shadow: 0 10px 15px -3px rgba(59,130,246,0.2);
  &:hover { background: $blue-500; }
}

.btn-secondary {
  background: $slate-800;
  color: white;
  border: 1px solid $slate-700;
  &:hover { background: $slate-700; }
}

.btn-outline {
  background: transparent;
  color: $slate-200;
  border: 1px solid $slate-700;
  &:hover { background: $slate-800; }
}

.btn-ghost {
  color: $slate-300;
  &:hover {
    background: rgba(30,41,59,0.5);
    color: white;
  }
}

.btn-glass {
  background: rgba(255,255,255,0.05);
  color: white;
  border: 1px solid rgba(255,255,255,0.1);
  backdrop-filter: blur(16px);
  box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);
  &:hover { background: rgba(255,255,255,0.1); }
}

// Sizes
.btn-sm   { height: 2rem;   padding: 0 0.75rem; font-size: 0.75rem; }
.btn-md   { height: 2.5rem; padding: 0.5rem 1rem; }
.btn-lg   { height: 3rem;   padding: 0 2rem;   font-size: 1.125rem; }
.btn-icon { height: 2.5rem; width: 2.5rem; }

// Loading spinner
.btn-spinner {
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-top-color: transparent;
  animation: spin 1s linear infinite;
  margin-right: 0.5rem;
}
```

### 12.2 Card

```scss
.card {
  border-radius: 12px;            // rounded-xl
  padding: 1.5rem;                // p-6
}

.card-default {
  background: $slate-900;
  border: 1px solid $slate-800;
}

.card-glass {
  background: rgba(15, 23, 42, 0.4);   // slate-900/40
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
}

.card-outline {
  background: transparent;
  border: 1px solid $slate-700;
}
```

### 12.3 Input

```scss
.input {
  display: flex;
  height: 2.5rem;
  width: 100%;
  border-radius: 8px;
  border: 1px solid rgba(51, 65, 85, 0.5);    // slate-700/50
  background: rgba(15, 23, 42, 0.5);          // slate-900/50
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  color: $slate-100;
  transition: all 200ms;

  &::placeholder {
    color: $slate-500;
  }
  &:focus {
    border-color: rgba(59, 130, 246, 0.5);
    background: rgba(15, 23, 42, 0.8);
    outline: none;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  &.input-error {
    border-color: rgba(239, 68, 68, 0.5);
    &:focus {
      border-color: rgba(239, 68, 68, 0.5);
      box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
    }
  }
}

.input-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: $slate-300;
}

.input-error-text {
  font-size: 0.75rem;
  color: $red-500;
}
```

### 12.4 Modal

```scss
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(4px);
}

.modal-content {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 28rem;            // max-w-md
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.1);
  background: $slate-900;
  padding: 1.5rem;
  box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
  margin: 0 1rem;
}

.modal-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: $slate-100;
}

.modal-close {
  border-radius: 8px;
  padding: 4px;
  color: $slate-400;
  &:hover {
    background: rgba(255,255,255,0.1);
    color: white;
  }
}
```

### 12.5 Logo

```scss
.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo-icon-wrapper {
  position: relative;
  display: flex;
  width: 2rem;
  height: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgba(37, 99, 235, 0.2);      // blue-600/20
  box-shadow: inset 0 0 0 1px rgba(59, 130, 246, 0.5); // ring-1 ring-blue-500/50
  transition: all 200ms;
}

.logo-icon-glow {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: rgba(59, 130, 246, 0.2);
  filter: blur(16px);                      // blur-lg
}

.logo-text {
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: white;
}

.logo-text-accent {
  color: $blue-500;
}
```

---

## 13. Page-Specific Patterns

### 13.1 Landing Page

| Element                   | Style Pattern                                                          |
|---------------------------|------------------------------------------------------------------------|
| Page bg                   | `bg-slate-950` + radial gradient overlay                               |
| Hero heading              | 4xl → 5xl → 7xl gradient text (white → slate-400)                     |
| Hero subtitle             | `text-lg/xl text-slate-400 leading-relaxed`                            |
| Version badge             | Rounded-full, border blue-500/30, bg blue-500/10, pulse dot            |
| Mock browser window       | rounded-xl, border white/10, bg slate-900/40, backdrop-blur, aspect-video |
| Mock window header        | 3 colored dots (red/yellow/green at 50% opacity), address bar mock     |
| How it Works steps        | 96px icon box, numbered badge, connecting gradient line                |
| Feature cards             | Card glass + hover lift + hover border-blue-500/30                     |
| CTA section               | Card glass + top gradient accent line + blur glow blob                 |
| Footer                    | bg-slate-950, border-t slate-900, icon size h-5 w-5                    |

### 13.2 Admin Dashboard

| Element                    | Style Pattern                                                        |
|----------------------------|----------------------------------------------------------------------|
| Layout                     | Flex h-screen, sidebar (w-64) + main area                            |
| Sidebar                    | bg-slate-900, border-r white/10, group headers uppercase tracking-wider |
| Sidebar active item        | bg-blue-600/10, text-blue-400, left indicator bar with glow          |
| Sidebar logout             | hover:bg-red-500/10 hover:text-red-400                                |
| Header                     | h-16, sticky, bg-slate-950/50 backdrop-blur-md                       |
| Search bar                 | bg-slate-900/50, border white/10, placeholder-slate-600               |
| KPI cards                  | Card p-5, h-32, sparkline bg with gradient, trend pill                |
| Charts                     | Recharts tooltip bg #0f172a, border #1e293b, grid #334155/50%         |
| "Sample Data" badge        | bg-amber-500/10, border amber-500/20, amber-400 text, pulse dot      |
| Audit log table            | Header bg-slate-950/50, hover:bg-white/5, divider white/5            |
| System health items        | Icon in bg-slate-800 rounded, status pill badge                       |
| Notification popover       | w-96, max-h-480px, rounded-xl, divide-y white/5                      |
| Unread notification dot    | w-1.5 h-1.5 rounded-full bg-blue-500                                 |
| Profile dropdown           | w-56, rounded-xl, shadow-2xl shadow-black/50                         |
| Role badge                 | text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border         |

### 13.3 User Dashboard (EDITOR / VIEWER / EXECUTOR)

| Element                    | Style Pattern                                                        |
|----------------------------|----------------------------------------------------------------------|
| Header                     | sticky h-16, bg-slate-950/80 backdrop-blur-xl                        |
| Brand icon                 | bg-gradient-to-br from-blue-500 to-blue-700, rounded-lg, shadow      |
| Workflow card (Editor)     | bg-slate-900/50, border white/5, hover:border-blue-500/50, glow      |
| Workflow card (Viewer)     | bg-slate-900/30, opacity-80, cursor-default, "View Only" lock badge  |
| Status badge (Active)      | bg-green-500/10, text-green-400, border-green-500/20                  |
| Status badge (Draft)       | bg-yellow-500/10, text-yellow-400, border-yellow-500/20               |
| Viewer info banner         | bg-blue-500/10, border-blue-500/20, Eye icon in bg-blue-500/20       |
| Empty state                | border-dashed border-slate-800, bg-slate-900/30, py-16               |
| "New Workflow" button      | bg-blue-600, shadow-blue-500/20, hover:bg-blue-500                   |

### 13.4 Auth Pages (Login / Register)

| Element                    | Style Pattern                                                        |
|----------------------------|----------------------------------------------------------------------|
| Layout bg                  | Radial gradient + 2 animated glow blobs (blue + purple)              |
| Form container             | max-w-md, centered, relative z-10                                    |
| Form card                  | Card glass variant, shadow-2xl, border-white/10, backdrop-blur-xl    |
| Form heading               | text-2xl font-bold text-white                                        |
| Form subtitle              | text-sm text-slate-400                                               |
| Error alert                | bg-red-500/10, border-red-500/20, text-red-500                       |
| Auth link                  | text-blue-400, hover:text-blue-300, font-medium                      |

### 13.5 Role Color Mapping

```scss
$role-colors: (
  'ADMIN': (
    bg: rgba(139, 92, 246, 0.2),
    text: #a78bfa,
    border: rgba(139, 92, 246, 0.3),
  ),
  'EDITOR': (
    bg: rgba(59, 130, 246, 0.2),
    text: #60a5fa,
    border: rgba(59, 130, 246, 0.3),
  ),
  'EXECUTOR': (
    bg: rgba(245, 158, 11, 0.2),
    text: #fbbf24,
    border: rgba(245, 158, 11, 0.3),
  ),
  'VIEWER': (
    bg: rgba(100, 116, 139, 0.2),
    text: #94a3b8,
    border: rgba(100, 116, 139, 0.3),
  ),
);
```

### 13.6 Notification Type Color Mapping

```scss
$notification-types: (
  'success': (
    bg: rgba(16, 185, 129, 0.1),
    text: #4ade80,
    icon: Check,
  ),
  'warning': (
    bg: rgba(234, 179, 8, 0.1),
    text: #facc15,
    icon: AlertTriangle,
  ),
  'error': (
    bg: rgba(239, 68, 68, 0.1),
    text: #f87171,
    icon: AlertCircle,
  ),
  'info': (
    bg: rgba(59, 130, 246, 0.1),
    text: #60a5fa,
    icon: Info,
  ),
);
```

---

## 14. Icon System

Seluruh icon menggunakan **Lucide React** (`lucide-react` v0.563).

### 14.1 Icon Sizes

| Token           | Tailwind       | Value  | Penggunaan                       |
|-----------------|----------------|--------|----------------------------------|
| `$icon-xs`      | `w-3 h-3`     | `12px` | Notification dismiss, trend arrow |
| `$icon-sm`      | `w-4 h-4`     | `16px` | Nav item, sidebar, button icon    |
| `$icon-md`      | `w-5 h-5`     | `20px` | Logo, header action, card icon    |
| `$icon-lg`      | `w-8 h-8`     | `32px` | Feature card, empty/overlay icon  |
| `$icon-xl`      | `w-10 h-10`   | `40px` | Step icon (How it Works)          |
| `$icon-xxl`     | `w-12 h-12`   | `48px` | Preview placeholder icon          |

### 14.2 Icons Digunakan

**Landing Page:** ArrowRight, Zap, Shield, GitBranch, Cpu, Layers, Activity
**Navbar:** Menu, X
**Footer:** Github, Twitter, Linkedin
**Admin Sidebar:** LayoutDashboard, Users, Settings, Shield, Activity, LogOut, Layers
**Admin Header:** Search, Bell, Menu, X, User, Settings, LogOut
**Dashboard Header:** LogOut, User, Boxes, ChevronDown
**Notifications:** Check, Info, AlertTriangle, AlertCircle, X, Bell
**KPI Cards:** ArrowUpRight, ArrowDownRight
**Charts:** BarChart3, PieChart, TrendingUp
**Dashboard:** Plus, Boxes, Lock, Clock, Eye, FolderOpen
**Logo:** Workflow

---

## Catatan untuk Migrasi ke SCSS

> [!IMPORTANT]
> Ketika melakukan migrasi ke full SCSS, perhatikan hal-hal berikut:

1. **Variable System**: Definisikan semua color tokens sebagai SCSS variables di file `_variables.scss`
2. **Mixin untuk Glassmorphism**: Buat mixin reusable untuk pattern backdrop-blur + semi-transparent bg + border
3. **Mixin untuk Responsive**: Buat breakpoint mixins yang match dengan breakpoints di atas
4. **Component SCSS Files**: Pisahkan setiap component ke file SCSS individu (`_button.scss`, `_card.scss`, dll.)
5. **Dark Mode**: Seluruh UI saat ini sudah dark mode only (forced `class="dark"` di html). Jika perlu light mode, siapkan color mapping.
6. **Transition Values**: Standarkan semua transition duration ke `200ms` (default) dan `300ms` (card hover)
7. **Z-Index Scale**: `z-10` (relative content), `z-40` (sticky header), `z-50` (sidebar/dropdown), `z-[60]` (popover), `z-[9999]` (modal)

---

*Dokumentasi ini di-generate dari analisis langsung kode sumber di `d:\workflow-builder\client\src\` pada 12 Februari 2026.*

# Agent Guidelines

This file gives coding agents the working rules for this repository.

## Stack

- Bun + Vite + React
- Tailwind CSS (v4, via `@tailwindcss/vite`)
- React Router
- Biome for linting/formatting

## Project Structure

- `src/api/` - API client setup (axios instance, interceptors)
- `src/assets/` - static assets imported by code (organize by scope; see "Asset Organization")
- `src/components/` - shared/reusable UI components
- `src/constants/` - app constants
- `src/hooks/` - reusable React hooks
- `src/pages/` - route-level pages
- `src/router/` - router configuration
- `src/services/` - API/service layer functions
- `src/styles/` - global styles

## Conventions

- Keep components small and focused.
- Prefer plain JavaScript/JSX patterns; use TypeScript only where it adds clarity (minimal typing).
- Use Tailwind utility classes for styling; avoid adding UI libraries unless requested.
- Keep naming and folder structure consistent with the existing layout.
- Run `bun lint` before finishing changes when possible.

## Design Implementation Workflow

- Design reference files are provided screen-by-screen in `docs/` (for example `docs/nec_syllabus_browser.html`).
- Implement one screen at a time. Match the provided design file as closely as practical, then report what was done and ask for the next screen/design.
- Do not attempt to verify the rendered screen (no browser, screenshot, or visual checks). The user will review the screen and report back.
- After implementing a screen, compile it with `bun run build` and run `bunx biome check` on the changed files. Then tell the user what to check.
- If an image or asset referenced by a design is missing locally, do not guess; tell the user what is missing and ask them to provide it.
- Use **Gravity UI icons** (`@gravity-ui/icons`) for icons. If a close Gravity icon is not available, use another icon library or an outsourced SVG/icon asset, and mention the substitution.
- Keep the UI aligned with `docs/DESIGN.md` (NEC Prep design system) when translating static design files into React components.

## Asset Organization

- Keep images/assets organized inside `src/assets/` by scope (do not dump everything in one flat folder).
- Use page-scoped folders for screen-specific assets: `src/assets/pages/<page-name>/...` (example: `src/assets/pages/home/syllabus-hero-corgi.png`).
- Use shared folders for reused assets: `src/assets/common/...` (logos, shared illustrations/icons) or feature folders when appropriate.
- Prefer descriptive kebab-case filenames (e.g. `nec-prep-logo.png`) and import assets from code instead of hardcoding remote URLs when local files are available.

## Commands

- `bun install` - install dependencies
- `bun dev` - start dev server
- `bun run build` - production build (`bun build` alone invokes Bun's bundler, not Vite)
- `bun lint` - lint/format check

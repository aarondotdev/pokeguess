# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Pokeguess — a Pokemon guessing game built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS 4.

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — run ESLint (flat config with next/core-web-vitals and next/typescript)
- `npm start` — serve production build

## Architecture

- **Next.js App Router** — all routes live under `app/`. Uses `layout.tsx` for root layout and `page.tsx` for pages.
- **Styling** — Tailwind CSS 4 via PostCSS. Global styles in `app/globals.css`.
- **Fonts** — Geist Sans and Geist Mono loaded via `next/font/google`, exposed as CSS variables.
- **Path aliases** — `@/*` maps to the project root (configured in `tsconfig.json`).

# Liframes - Life Organization App

## Project Prompt for AI-Assisted Development

---

## 🔄 Prompt Maintenance Instructions

### How to Use This Prompt

**At the START of every new conversation:**
1. Upload this document or paste its contents
2. State: "Continuing development of Liframes. Here is the project prompt."
3. Briefly describe what you want to work on in this session
4. Reference the current development phase and any progress made

**At the END of every session:**
1. Request: "Generate an updated prompt for the next session"
2. The AI should provide:
   - Updated progress summary
   - What was completed this session
   - Current phase status
   - Recommended next steps
   - Any schema changes or new decisions made
3. Save the updated prompt, replacing or versioning the previous one

### Progress Tracking Section

```
═══════════════════════════════════════════════════════════
CURRENT PROGRESS
═══════════════════════════════════════════════════════════
Phase: 1 of 5 (Foundation)
Status: Mostly Complete
Last Session: 2025-12-14
Next Priority: Connect Sleep Tracking API & Start Workout Module

Completed:
- [x] Phase 1: Foundation (MVP)
  - [x] Project setup (Next.js 16, Tailwind, Supabase SSR, shadcn/ui)
  - [x] Authentication flow (Login/Register UI & Logic)
  - [x] Basic dashboard (Sleep card component)
  - [x] Sleep tracking (UI created, backend pending)
  - [x] PWA setup (Manifest, Icons, Meta tags)
  - [x] Database Schema (Defined and Migrated)
  - [x] Local Development (Docker-based Supabase running)
- [ ] Phase 2: Core Tracking
  - [ ] Workout tracking with templates
  - [ ] Food diary
  - [ ] Recipe storage
  - [ ] Reading log
- [ ] Phase 3: Planning & People
  - [ ] Shopping lists
  - [ ] Meal planning
  - [ ] Contacts/People module
  - [ ] Important dates
- [ ] Phase 4: Advanced Features
  - [ ] Custom trackers builder
  - [ ] Weekly summary generation
  - [ ] Push notifications
  - [ ] Offline support
- [ ] Phase 5: Polish & Integration
  - [ ] Data visualization
  - [ ] Open Food Facts API
  - [ ] Import/export
  - [ ] Performance optimization

Notes (Session 2025-12-14):
- Initialized Next.js project with App Router.
- Implemented deep slate dark mode theme.
- Fixed database schema circular dependency (workouts <> templates).
- Successfully set up local Supabase with Docker; keys added to .env.local.
- Added `db:start`, `db:stop`, `db:reset` scripts to package.json.
═══════════════════════════════════════════════════════════
```

## Overview

Build **Liframes**, a comprehensive life organization web application that enables users to track all aspects of their daily life. The app should be deployable as a Progressive Web App (PWA) to enable mobile installation and push notifications. The name "Liframes" represents "life + frames" - framing and capturing moments and metrics of your life.

## Technical Stack

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: React Context + React Query (TanStack Query)
- **PWA**: next-pwa for service worker and offline support
- **Charts/Visualization**: Recharts or Chart.js for dashboard cards

### Backend
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime subscriptions
- **Storage**: Supabase Storage (for profile images, recipe photos)
- **Push Notifications**: Web Push API with Supabase Edge Functions

### Deployment
- **Platform**: Railway or Vercel
- **Domain**: Custom domain support
- **SSL**: Automatic

## Architecture

### Database Schema (Supabase/PostgreSQL)

See `supabase/migrations/20240101000000_init.sql` for full schema. The schema includes tables for:
- Profiles & Auth
- Sleep Logs
- Workouts & Templates
- Food Logs & Recipes
- Reading Logs
- Shopping Lists & Items
- Meal Plans
- Contacts & Important Dates
- Custom Trackers

## Core Features
... (See `docs/liframes-prompt.md` in repo for full feature list if needed)

# Law Enforcement Platform - Design Guidelines

## Design Approach: Professional Utility Application

**Selected Approach:** Design System-Based (Fluent Design + Linear-inspired)
**Justification:** Law enforcement platform requires stability, clarity, and efficiency. Drawing from Microsoft Fluent Design for enterprise data handling and Linear for modern professional aesthetics.

**Core Principles:**
- Professional trustworthiness over visual flair
- Information density with clear hierarchy
- Quick task completion and efficient workflows
- Role-based visual differentiation
- Serious, authoritative tone

---

## Color Palette

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Primary: 220 70% 45% (Professional blue)
- Secondary: 220 15% 35% (Neutral slate)
- Success: 145 60% 42%
- Warning: 35 90% 55%
- Danger: 0 75% 55%
- Text Primary: 220 20% 10%
- Text Secondary: 220 10% 45%
- Border: 220 15% 85%

**Dark Mode:**
- Background: 220 20% 8%
- Surface: 220 18% 12%
- Primary: 220 75% 55%
- Secondary: 220 12% 65%
- Success: 145 55% 48%
- Warning: 35 85% 60%
- Danger: 0 70% 60%
- Text Primary: 220 10% 95%
- Text Secondary: 220 10% 70%
- Border: 220 15% 20%

**Accent Colors:**
- Case Type: 200 70% 50% (Investigation blue)
- Intelligence Type: 270 65% 55% (Intel purple)
- Operation Type: 15 75% 50% (Operation orange)

---

## Typography

**Font Families:**
- Primary: 'Inter' (Google Fonts) - UI, body text
- Monospace: 'JetBrains Mono' (Google Fonts) - case IDs, technical data

**Scale:**
- Display: text-4xl font-bold (36px)
- H1: text-3xl font-semibold (30px)
- H2: text-2xl font-semibold (24px)
- H3: text-xl font-semibold (20px)
- H4: text-lg font-medium (18px)
- Body: text-base (16px)
- Small: text-sm (14px)
- Caption: text-xs (12px)

**Weights:** Regular (400), Medium (500), Semibold (600), Bold (700)

---

## Layout System

**Spacing Units:** Consistent use of 2, 4, 6, 8, 12, 16, 20, 24 (tailwind units)
- Micro spacing: p-2, gap-2
- Standard component spacing: p-4, gap-4, m-6
- Section spacing: p-8, py-12, gap-8
- Major layout gaps: p-16, py-20

**Grid System:**
- Container: max-w-7xl mx-auto
- Sidebar: 280px fixed width
- Content area: flex-1
- Card grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3

---

## Component Library

**Navigation:**
- Top Bar: Fixed header with user profile, notifications, role badge
- Sidebar: Collapsible navigation with icon + text, role-based menu items
- Breadcrumbs: Always visible for deep navigation context

**AI Interface Panel:**
- Prominent "Ask AI" button in top bar
- Modal/drawer with tabbed interface: General | Policy | Law | Scenario
- Chat-style interface with message history
- Loading states with AI processing indicators
- Clear distinction between user queries and AI responses

**Project Cards:**
- Large cards with project type badge (Case/Intel/Operation)
- Status indicator dot (Active, Pending, Closed)
- Key metadata: ID, assigned officers, created date, priority
- Quick action buttons: View, Edit, Archive
- Color-coded left border by project type

**Data Tables:**
- Sortable columns with hover states
- Row selection with checkboxes
- Inline edit capabilities
- Pagination at bottom
- Density toggle (compact/comfortable)
- Export functionality

**Forms:**
- Grouped fields with clear labels above inputs
- Required field indicators (*)
- Validation states with inline error messages
- Multi-step forms for complex project creation
- Auto-save indicators
- Dark mode friendly input backgrounds

**Role Badges:**
- Detective: 220 70% 45% background
- Officer: 145 60% 42% background
- Admin: 270 65% 55% background
- Subtle pill shape with white text

**Dashboard Widgets:**
- Stat cards: Large number with label and trend indicator
- Recent activity feed: Timeline-style list
- Quick actions: Grid of frequently used features
- Charts: Clean, minimal data visualizations (consider Chart.js)

**Project Management:**
- Kanban board view option
- List view with filters and search
- Timeline/calendar view
- Detail panel with tabbed sections: Overview, Evidence, Notes, Activity Log

---

## Interaction Patterns

**Navigation Flow:**
- Dashboard → Project List → Project Detail → Sub-sections
- AI Assistant accessible from any page via global button
- Quick create dropdown in header

**Loading States:**
- Skeleton screens for content areas
- Spinner for actions (button states)
- Progress bars for file uploads

**Feedback:**
- Toast notifications (top-right): Success, error, info
- Confirmation dialogs for destructive actions
- Inline validation on form blur

**Accessibility:**
- WCAG AA contrast ratios maintained
- Focus states clearly visible (ring-2 ring-primary)
- Screen reader labels for icons
- Keyboard navigation support (Tab, Enter, Escape)

---

## Visual Hierarchy

**Dashboard:**
- Header with welcome message and date
- Stats row: 4 cards showing active cases, pending intel, team members, AI queries
- Main content: Recent projects grid (3 columns)
- Right sidebar: Activity feed, quick links

**Project Detail:**
- Hero section: Project title, type badge, status, assigned team
- Tabbed content: Information, Timeline, Evidence, Collaboration, AI Analysis
- Sticky action bar: Edit, Archive, Share, Generate Report

**AI Interface:**
- Clear tab selection for question types
- Input area with submit button and mic icon (future voice)
- Response area with syntax highlighting for code/policy references
- History sidebar showing previous queries

---

## Images

**No hero images required** - This is a utility application, not marketing.

**UI Graphics:**
- Use Heroicons throughout for consistency
- Empty state illustrations: Simple line art for "No projects yet", "No search results"
- User avatars: Initials-based colored circles when no photo uploaded
- Project type icons: Badge, Briefcase, Shield icons from Heroicons

---

## Performance Considerations

- Lazy load project lists (virtual scrolling for 100+ items)
- Debounced search inputs
- Optimistic UI updates for quick feedback
- Client-side caching of frequently accessed data

**Critical Success Factors:**
- Information at a glance: Dense but scannable layouts
- Fast task completion: Maximum 3 clicks to any action
- Trust signals: Professional design language, clear role indicators
- AI integration: Seamless, non-intrusive, always accessible
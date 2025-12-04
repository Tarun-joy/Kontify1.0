# Kontify 1.0

A modern, interactive node-based canvas application built with Next.js 14 and React 18.

## Project Overview

Kontify is a visual node editor where users can create, connect, and manage different types of nodes on an interactive canvas. Think of it as a visual workflow/content management tool similar to Notion or FigJam.

## Tech Stack

- **Framework**: Next.js 14.2.3 (App Router)
- **UI Library**: React 18.3.1
- **Node Canvas**: @xyflow/react 12.0.0
- **Styling**: Tailwind CSS 3.4.1
- **Icons**: lucide-react
- **Language**: TypeScript 5

## Project Structure

```
/src
├── /app                    # Next.js App Router
│   ├── layout.tsx         # Root layout with metadata
│   ├── page.tsx           # Home page (dynamic imports NodeCanvas)
│   └── globals.css        # Global styles
│
└── /components            # React components
    ├── NodeCanvas.tsx     # Main canvas with ReactFlow
    ├── Sidebar.tsx        # Left sidebar with node types
    ├── EditorPanel.tsx    # Right-side rich text editor
    └── /nodes             # Custom node components
        ├── InputNode.tsx  # Text input node (green)
        ├── ChatNode.tsx   # AI chat node (indigo)
        └── NoteNode.tsx   # Rich text note node (amber)
```

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Node Types

1. **Input Node** - Simple text input with copy/delete actions
2. **Chat Node** - AI conversation interface with message history
3. **Note Node** - Rich text editor with formatting toolbar

## Key Features

- Drag-and-drop node creation from sidebar
- Node connections with animated edges
- Snap-to-grid (16px)
- Mini-map navigation
- Rich text editing with keyboard shortcuts (Cmd/Ctrl + B/I/U)
- Dark theme with indigo accent colors

## Design System

- Background: `#0a0a0f`
- Surface: `#12121a`
- Accent: `#6366f1` (Indigo)
- Font: DM Sans (primary), JetBrains Mono (code)

## Development Notes

- NodeCanvas uses dynamic import with `ssr: false` for ReactFlow compatibility
- Node data includes callbacks injected by NodeCanvas for state management
- EditorPanel uses contentEditable with custom toolbar for rich text

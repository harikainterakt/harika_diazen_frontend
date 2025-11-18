# REINVENT Molecular Optimizer

## Overview

This is a full-stack web application for molecular optimization using REINVENT (Reinforcement Learning for Structural Evolution). The app provides a modern, scientific interface for generating and optimizing molecular structures with multi-objective optimization capabilities. It features real-time SMILES visualization, 3D molecular rendering, and comprehensive property analysis.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for build tooling
- **UI Library**: Combines shadcn/ui components (built on Radix UI) with Tailwind CSS
- **State Management**: React hooks for local state, TanStack Query for server state
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with custom CSS variables for theming

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API with JSON responses
- **Development**: Hot module replacement via Vite integration
- **Build**: esbuild for server bundling, Vite for client bundling

### Database Architecture
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Type-safe database schema with Zod validation
- **Storage**: In-memory storage for development with interface for database persistence
- **Migrations**: Drizzle Kit for schema management

## Key Components

### Molecular Visualization
- **3D Rendering**: 3Dmol.js for interactive 3D molecular structures
- **2D Structures**: RDKit.js for 2D chemical structure rendering
- **Property Calculation**: Real-time molecular property computation (MW, LogP, TPSA, etc.)
- **SMILES Validation**: Client-side and server-side SMILES notation validation

### Multi-Objective Optimization
- **Model Selection**: Support for Autoregressive and GFlowNet models
- **Objective Configuration**: Customizable optimization objectives with weights and ranges
- **Advanced Options**: Similarity constraints, diversity penalties, and random seeds
- **Real-time Updates**: Live property updates as users modify SMILES inputs

### Data Visualization
- **Results Table**: Sortable, filterable table of generated molecules
- **Progress Tracking**: Real-time generation progress with visual indicators
- **Export Functions**: Download capabilities for molecular data and structures
- **Plotting**: Plotly.js integration for data visualization (configured but not fully implemented)

### User Interface
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Component Library**: Comprehensive UI components (buttons, cards, forms, tables)
- **Toast Notifications**: User feedback system for actions and errors
- **Keyboard Shortcuts**: Ctrl+Enter for quick generation triggering

## Data Flow

1. **SMILES Input**: User enters molecular SMILES notation
2. **Validation**: Real-time validation with property calculation
3. **Configuration**: User configures optimization objectives and parameters
4. **Generation**: API request to generate optimized molecules
5. **Visualization**: Real-time display of results with 2D/3D structures
6. **Export**: Download results in various formats

## External Dependencies

### Frontend Libraries
- **React Ecosystem**: React 18, React DOM, React Query
- **UI Components**: Radix UI primitives, Lucide React icons
- **Utilities**: class-variance-authority, clsx, tailwind-merge
- **Molecular Libraries**: 3Dmol.js, RDKit.js, Plotly.js (loaded via CDN)

### Backend Dependencies
- **Server**: Express.js with middleware for JSON parsing and CORS
- **Database**: Drizzle ORM, @neondatabase/serverless for PostgreSQL
- **Utilities**: Zod for validation, date-fns for date handling
- **Development**: tsx for TypeScript execution, nodemon-like functionality

### Development Tools
- **Build**: Vite with React plugin, esbuild for server bundling
- **TypeScript**: Strict configuration with path mapping
- **Linting**: ESLint configuration (implied by TypeScript setup)
- **CSS**: PostCSS with Tailwind CSS and Autoprefixer

## Deployment Strategy

### Development
- **Hot Reload**: Vite dev server with HMR for client, tsx for server
- **Environment**: NODE_ENV=development with development-specific features
- **Database**: In-memory storage for quick development iteration
- **Assets**: Served directly by Vite dev server

### Production
- **Build Process**: 
  1. Vite builds client assets to `dist/public`
  2. esbuild bundles server code to `dist/index.js`
- **Static Assets**: Express serves built client files
- **Database**: PostgreSQL with Drizzle ORM migrations
- **Environment**: NODE_ENV=production with optimized builds

### Database Strategy
- **Schema**: Defined in shared/schema.ts with type safety
- **Tables**: molecules, optimization_configs, generation_results
- **Migrations**: Drizzle Kit manages schema changes
- **Connection**: Environment-based DATABASE_URL configuration

## Recent Changes

### October 2025 - Custom Property Objectives System ✅ COMPLETED
- **Custom Properties Backend**: Complete CRUD API for user-defined molecular properties
  - Database schema with support for custom property definitions using PostgreSQL persistence
  - DatabaseStorage implementation with full CRUD operations
  - RESTful API endpoints: GET, POST, PATCH, DELETE /api/custom-properties
  - Six sample custom properties pre-loaded: Reactive Groups, LogD pH 7.4, Synthetic Accessibility, BBB Permeability, Aromatic Rings, QED Score
- **Custom Property Dialog**: UI component for creating and editing custom properties
  - Configurable name, description, category, and unit fields
  - Support for calculation types: backend, ML model, or manual input
  - Range configuration with hasRange, rangeMin, rangeMax, rangeStep fields
  - Category system: Custom, Structural, ADMET, Safety, Physical, Target-Specific
- **Auto-Add Feature**: Newly created custom properties automatically appear in Selected Property Objectives
  - Mutation onSuccess handler adds property immediately after creation
  - Default weight of 0.7 with configurable target range
  - Dialog closes automatically after successful creation
  - Toast notification confirms creation and addition
- **OptimizationConfig Integration**: Full integration with optimization workflow
  - OptimizationObjectives extended with customProperties field: `{ [key: string]: { enabled: boolean; weight: number; min?: number; max?: number } }`
  - handlePropertiesChange recognizes custom_ prefixed IDs and persists them
  - selectedProperties useMemo includes custom properties from objectives.customProperties
  - Custom properties work end-to-end with property cards, sliders, and range configuration
- **PropertyObjectivesSelector Integration**: Enhanced selector with full custom property support
  - Automatic fetching and merging of custom properties with predefined ones
  - Search functionality includes both predefined and custom properties
  - Dynamic property ID prefixing for custom properties (custom_1, custom_2, etc.)
  - "Added" badge shows for properties already in Selected Property Objectives section

### July 2025 - Three Design Architecture System
- **Design 1**: Sidebar Generation Mode with 30/70 panel split (original comprehensive interface)
- **Design 2**: Topbar Selection Mode with grid-based visualization layout
- **Design 3**: Tabbed Structure separating Generation and Visualization modes for cleaner interface
- **Neighborhood Explorer**: Added new transformer-based molecular exploration mode with:
  - Chemical space visualization with similarity-based positioning
  - Precedence analysis with NLL scoring
  - Neighborhood statistics and coverage metrics
  - Exhaustive molecular neighborhood exploration capabilities
- **Diagen Branding**: Updated to purple color scheme matching company branding
- **Navigation System**: Easy switching between all three design approaches

### July 2025 - Comprehensive REINVENT Workflow Integration
- **Generation Mode Selector**: Complete REINVENT workflow coverage with 5 modes (De novo MOO, Mol2Mol, Selective Binders, Chemical Series, Neighborhood Explorer)
- **Mol2Mol Configuration**: Advanced molecular transformation with scaffold hopping, substructure preservation, and similarity controls
- **Selective Binder Design**: Multi-target optimization with primary/anti-target specification and selectivity metrics
- **MMP Visualization**: Matched Molecular Pairs analysis for structure-activity relationship studies
- **Sample Data Integration**: Comprehensive sample dataset with realistic docking results and interaction analysis
- **UI Component Library**: Added RadioGroup, Slider, Switch, and Textarea components for advanced configuration
- **Unified Interface**: Conditional configuration panels based on generation mode selection

### July 2025 - Advanced Visualization and Molecular Docking Integration
- **3D Pose Viewer**: Interactive 3D visualization of molecular docking poses using 3Dmol.js
- **Interaction Diagrams**: 2D canvas-based visualization of molecular binding interactions
- **Binding Heatmaps**: SVG-based heatmap showing atomic contributions to binding affinity
- **Enhanced Visualization Component**: Unified tabbed interface integrating all visualization modes
- **Comprehensive Docking System**: Full molecular docking pipeline with 5 kinase targets
- **Backend Integration**: Real-time docking analysis with configurable parameters
- **Advanced UI Components**: Added Tabs, Tooltip, and Separator components for enhanced user experience

### December 2024 - Comprehensive SMILES Library Integration
- **Enhanced Molecule Library**: Added comprehensive SMILES coverage with 40+ molecules across 6 categories
- **Categorized Organization**: Organized molecules into Common Drugs, Lead Optimization, Fragments, Property Examples, Challenging Cases, and Test Cases
- **Advanced Selection UI**: Added category-based filtering with dropdown selection for easy navigation
- **Property-Based Examples**: Included molecules demonstrating different property ranges (MW, LogP, TPSA, etc.)
- **Complex Molecule Support**: Added challenging cases including macrocycles, natural products, and peptides
- **Fragment Library**: Added comprehensive fragment-based drug design examples
- **User Interface**: Enhanced SMILES input with scrollable, categorized molecule selection

### Technical Implementation
- **Modular Design**: Separated molecules into logical categories (SMILES_EXAMPLES, LEAD_COMPOUNDS, FRAGMENTS, etc.)
- **Type Safety**: Added category fields and expected property ranges for each molecule type
- **UI Components**: Integrated Select dropdown with category filtering and improved button layout
- **Performance**: Added scrollable container for large molecule lists with tooltips for descriptions

The application follows a clean separation of concerns with shared TypeScript types, modular React components, and a RESTful API design. The architecture supports both rapid development and production deployment with proper type safety throughout the stack.
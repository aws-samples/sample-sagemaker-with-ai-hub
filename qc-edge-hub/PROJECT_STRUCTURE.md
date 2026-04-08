# QC Edge Hub - Project Structure

## Overview
QC Edge Hub is a React-based web application for managing AI model workflows from selection through deployment.

## Technology Stack
- **Frontend Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS (dark theme)
- **Testing**: Vitest, React Testing Library, fast-check
- **Code Quality**: ESLint, Prettier

## Folder Structure

```
qc-edge-hub/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components for each workflow step
│   ├── contexts/       # React Context providers for state management
│   ├── services/       # API client services
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   ├── test/           # Test setup and utilities
│   ├── App.tsx         # Main application component
│   ├── main.tsx        # Application entry point
│   └── index.css       # Global styles with Tailwind directives
├── public/             # Static assets
└── ...config files
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run tests once
- `npm run test:watch` - Run tests in watch mode
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

## Development Guidelines

### Component Organization
- Place reusable UI components in `src/components/`
- Place page-level components in `src/pages/`
- Export components from index files for clean imports

### State Management
- Use React Context API for global state
- Create context providers in `src/contexts/`
- Keep contexts focused on specific domains (Model, Workflow, Job, Config)

### API Services
- Create service classes in `src/services/`
- Each service should handle a specific domain (Models, Datasets, Training, etc.)
- Use consistent error handling across all services

### Testing
- Write unit tests alongside components (`.test.tsx` files)
- Use React Testing Library for component tests
- Use fast-check for property-based tests
- Run tests before committing code

### Code Style
- Follow ESLint rules
- Format code with Prettier before committing
- Use TypeScript for type safety
- Follow React best practices and hooks rules

## Dark Theme
The application uses a dark theme with:
- Background: gray-900
- Text: gray-100
- Primary accent: orange-500
- Secondary accent: cyan-500

Tailwind CSS is configured with these colors in `tailwind.config.js`.

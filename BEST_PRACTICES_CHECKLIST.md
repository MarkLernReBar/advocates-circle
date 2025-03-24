# Advocates Circle Project Structure Best Practices Checklist

## Project Structure Cleanup

### File Duplication Issues
- [ ] Remove duplicate login components:
  - [ ] Choose between `Login.tsx` and `LoginPage.tsx` (recommended: keep `LoginPage.tsx`)
  - [ ] Update all imports and routes to reference the chosen component
- [ ] Remove duplicate "Not Found" pages:
  - [ ] Choose between `NotFound.tsx` and `NotFoundPage.tsx` (recommended: keep `NotFoundPage.tsx`)
  - [ ] Update all imports and routes to reference the chosen component
- [ ] Consolidate layout components:
  - [ ] Merge `Layout.tsx` and `DashboardLayout.tsx` into a single component with flexible props
  - [ ] Update all imports to use the consolidated layout component

### Folder Structure Improvements
- [ ] Standardize the component organization:
  ```
  advocates-circle/
    src/
      components/
        base/        # Fundamental UI components (Button, Input, etc.)
        layouts/     # Layout containers
        features/    # Feature-specific components grouped by feature
        shared/      # Components used across multiple features
      pages/         # Page components that correspond to routes
      hooks/         # Custom React hooks
      utils/         # Utility functions
      services/      # API service functions
      types/         # TypeScript type definitions
      context/       # React context providers
      assets/        # Static assets (images, fonts, etc.)
  ```
- [ ] Move all current components to appropriate folders based on their purpose
- [ ] Rename components to follow consistent naming conventions (e.g., all page components end with "Page")

## Monorepo Structure Optimization

### Current Structure Assessment
- [ ] Evaluate the current monorepo structure:
  - Front-end code is in `advocates-circle/` directory
  - Back-end code is in `packages/server/` directory

### Recommended Structure
- [ ] Reorganize for better separation of concerns:
  ```
  advocacyPortalAzureDB/
    packages/
      client/          # Renamed from advocates-circle
        src/
          ...
      server/
        src/
          ...
      shared/          # New package for shared types and utilities
        src/
          types/
          utils/
  ```
- [ ] Create a shared package for common types and utilities between client and server
- [ ] Update workspace configuration in root package.json to reflect new structure

## Code Standardization

### TypeScript Configuration
- [ ] Ensure consistent TypeScript configuration across packages:
  - [ ] Use consistent compiler options
  - [ ] Setup proper path aliases for cleaner imports
  - [ ] Share common types through a shared package or type references

### Component Standards
- [ ] Establish consistent component patterns:
  - [ ] Use functional components with TypeScript interfaces
  - [ ] Use consistent prop naming conventions
  - [ ] Implement proper prop validation
  - [ ] Separate component logic from presentation when appropriate

### Styling Approach
- [ ] Standardize styling methodology:
  - [ ] Use Tailwind CSS consistently across components
  - [ ] Create reusable class compositions with tailwind-merge
  - [ ] Extract common design tokens to theme configuration

## Dependency Management

### Package.json Cleanup
- [ ] Review and clean up dependencies in all package.json files:
  - [ ] Remove unused dependencies
  - [ ] Standardize dependency versions across packages
  - [ ] Move devDependencies to appropriate level (root vs. package-specific)
- [ ] Consider using a tool like npm-check or depcheck to identify unused dependencies

### Workspace Configuration
- [ ] Optimize npm/yarn workspace configuration:
  - [ ] Set up proper workspace-level scripts
  - [ ] Configure shared development dependencies at root level
  - [ ] Configure proper build order for interdependent packages

## Specific Files to Remove or Consolidate

### Deprecated Files
- [ ] Remove the following files:
  - [ ] `advocates-circle/src/pages/Login.tsx` (if LoginPage.tsx is chosen)
  - [ ] `advocates-circle/src/pages/NotFound.tsx` (if NotFoundPage.tsx is chosen)
  - [ ] `advocates-circle/src/components/shared/Layout.tsx` (if consolidated with DashboardLayout)

### Consolidate Similar Components
- [ ] Identify and consolidate similar components:
  - [ ] Look for components with similar functionality but different implementations
  - [ ] Create base components that can be extended for specific use cases
  - [ ] Use composition patterns for component variations

## Development Workflow Improvements

### Linting and Formatting
- [ ] Set up consistent linting and formatting rules:
  - [ ] ESLint configuration for TypeScript and React
  - [ ] Prettier configuration for code formatting
  - [ ] Add pre-commit hooks for linting and formatting

### Testing Infrastructure
- [ ] Implement testing best practices:
  - [ ] Set up Jest or Vitest for unit testing
  - [ ] Configure React Testing Library for component testing
  - [ ] Implement test coverage requirements

### Documentation
- [ ] Improve project documentation:
  - [ ] Add or update README.md files in each package
  - [ ] Document component API with example usage
  - [ ] Create architecture diagrams explaining the project structure

## Continuous Integration
- [ ] Set up CI/CD pipelines:
  - [ ] Configure build steps for each package
  - [ ] Run tests and linting as part of CI
  - [ ] Automate deployment process 
# @advocates-circle/client

Frontend React application for the Advocates Circle platform.

## Features

- Advocate dashboard for challenge management and profile settings
- Admin interface for managing advocates and challenges
- Responsive design built with Tailwind CSS
- Authentication with Azure AD

## Component Structure

The components are organized into the following categories:

- `base/`: Fundamental UI components (Button, Input, etc.)
- `layouts/`: Layout containers
- `features/`: Feature-specific components grouped by feature
- `shared/`: Components used across multiple features
- `theme/`: Theme configuration and providers

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint the code
npm run lint
```

## Path Aliases

This project uses path aliases for cleaner imports:

```typescript
// Instead of relative paths like:
import Button from '../../../../components/base/Button';

// You can use:
import Button from '@components/base/Button';
```

Available aliases:
- `@/*`: src directory
- `@components/*`: components directory
- `@pages/*`: pages directory
- `@services/*`: services directory
- `@utils/*`: utilities directory
- `@hooks/*`: custom React hooks
- `@context/*`: React context providers
- `@shared/*`: shared package types and utilities 
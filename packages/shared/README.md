# @advocates-circle/shared

Shared types and utilities for the Advocates Circle platform.

## Usage

This package contains:

- TypeScript interfaces for data models used across frontend and backend
- Shared utility functions for formatting, validation, etc.

## Available Exports

### Types

```typescript
// User types
import { User, UserRole, AdvocateProfile } from '@advocates-circle/shared';

// Challenge types
import { Challenge, ChallengeStatus, Submission } from '@advocates-circle/shared';
```

### Utilities

```typescript
// Formatting utilities
import { formatDate, truncateText, formatCurrency, toTitleCase } from '@advocates-circle/shared';

// Validation utilities
import { isValidEmail, isStrongPassword, isValidPhoneNumber, isValidUrl } from '@advocates-circle/shared';
```

## Development

```bash
# Build the package
npm run build

# Watch for changes
npm run watch
``` 
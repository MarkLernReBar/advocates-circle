# Advocates Circle Platform

A monorepo for the Advocates Circle platform, providing tools for advocates to engage with challenges and for administrators to manage the platform.

## Project Structure

This project follows a monorepo structure with the following packages:

```
advocacyPortalAzureDB/
  packages/
    client/          # React frontend application
      src/
        components/  # UI components organized by type
        pages/       # Page components for routes
        services/    # API service functions
        ...
    server/          # Backend API server
      src/
        controllers/ # Request handlers
        models/      # Data models
        routes/      # API route definitions
        ...
    shared/          # Shared types and utilities
      src/
        types/       # TypeScript type definitions
        utils/       # Shared utility functions
```

## Key Features

### Invite-Based User Registration

The platform implements a secure invite-only registration system:

1. Admins can generate invite links for potential advocates and admins
2. Each invite has a unique token and expires after 7 days
3. New users can only register with a valid invitation link
4. The registration form pre-fills the invited email address
5. Upon registration, users are assigned the role specified in the invitation

#### Invite Management (Admin Functions)

- Create invites with specified roles (advocate or admin)
- View all sent invitations and their statuses
- Track invitation statistics

### User Onboarding Flow

The platform includes a structured onboarding process for new users:

1. After successful registration, new users enter the onboarding flow
2. The system tracks onboarding progress via the `hasCompletedOnboarding` user field
3. New users are presented with a form to complete their advocate profile
4. The platform provides appropriate defaults for new users during onboarding
5. Upon completion, users are redirected to their personalized dashboard

## Development Setup

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
# Start the MySQL Docker container
docker-compose up -d

# Apply database migrations
npm run db:migrate
```

3. Start the development server:
```bash
# In the packages/server directory
cd packages/server && npm run dev

# In another terminal, in the packages/client directory
cd packages/client && npm run dev
```

## Building for Production

```bash
# Build all packages
npm run build

# Build only shared package
npm run build:shared

# Build only client package
npm run build:client
```

## Testing

### Testing Invite-Based Registration

To test the invite-based registration:

1. Start both the server and client applications
2. Log in as an admin (default: admin@example.com, password: password)
3. Navigate to User Management
4. Create a new invitation (specify email and optional expiration date)
5. Copy the generated invitation link
6. Use the link to register a new user account
7. Verify the invite status is updated in the admin interface

### Testing Onboarding Flow

To test the user onboarding process:

1. Register as a new user using an invite
2. Complete the onboarding form that appears after registration
3. Verify that you're redirected to the dashboard after completing onboarding
4. Check that the user's onboarding status is updated in the database
5. Verify that the advocate profile shows the correct information

## Code Standards

This project uses:
- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Husky and lint-staged for pre-commit hooks

## Documentation

For more detailed documentation, please refer to:

- [Testing Checklist](./TESTING-CHECKLIST.md) - Detailed testing procedures
- [Invite System](./INVITE_SYSTEM.md) - Technical details of the invite system

## License

Private - All rights reserved.

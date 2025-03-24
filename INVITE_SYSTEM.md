# Invite System Documentation

## Overview

The Advocacy Portal employs an invite-based registration system to ensure controlled access to the platform. This system allows administrators to generate invitation links that can be sent to potential advocates, enabling them to register on the platform with predefined roles and permissions.

## Key Features

- **Admin-Generated Invites**: Only users with admin privileges can create invitations
- **Customizable Permissions**: Admins can specify the role and initial permissions of invitees
- **Expiring Invites**: Invitations can be set to expire after a specified period
- **Invitation Tracking**: Admins can view the status of all sent invitations
- **Email Integration**: Invitations can be sent directly via email through the platform
- **Secure Registration**: Users can only register with a valid invitation link
- **Onboarding Integration**: Successful registration via invite seamlessly transitions to the user onboarding flow

## Database Schema

The invite system relies on the following database structure:

```sql
CREATE TABLE IF NOT EXISTS Invites (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  token VARCHAR(255) NOT NULL,
  status ENUM('pending', 'accepted', 'expired') DEFAULT 'pending',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  expiresAt DATETIME,
  admin_id VARCHAR(36),
  CONSTRAINT fk_admin FOREIGN KEY (admin_id) REFERENCES Users(id)
);
```

## Invite Statuses

- **Pending**: Invitation has been created but not yet accepted
- **Accepted**: User has successfully registered using the invitation
- **Expired**: Invitation has passed its expiration date without being used

## Backend API Endpoints

### 1. Create Invite

```
POST /api/invites
```

**Request Body:**
```json
{
  "email": "advocate@example.com",
  "expiresIn": "7d" // optional, defaults to 7 days
}
```

**Response:**
```json
{
  "success": true,
  "invite": {
    "id": "uuid",
    "email": "advocate@example.com",
    "token": "random-token",
    "status": "pending",
    "createdAt": "2023-01-01T00:00:00Z",
    "expiresAt": "2023-01-08T00:00:00Z"
  },
  "inviteLink": "https://advocacy-portal.com/register?token=random-token"
}
```

### 2. List Invites

```
GET /api/invites
```

**Response:**
```json
{
  "success": true,
  "invites": [
    {
      "id": "uuid1",
      "email": "advocate1@example.com",
      "status": "pending",
      "createdAt": "2023-01-01T00:00:00Z",
      "expiresAt": "2023-01-08T00:00:00Z"
    },
    {
      "id": "uuid2",
      "email": "advocate2@example.com",
      "status": "accepted",
      "createdAt": "2023-01-01T00:00:00Z",
      "expiresAt": "2023-01-08T00:00:00Z"
    }
  ]
}
```

### 3. Verify Invite Token

```
GET /api/invites/verify?token=random-token
```

**Response:**
```json
{
  "success": true,
  "valid": true,
  "invite": {
    "email": "advocate@example.com"
  }
}
```

### 4. Register with Invite

```
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "advocate@example.com",
  "password": "secure-password",
  "name": "John Doe",
  "inviteToken": "random-token"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user-uuid",
    "email": "advocate@example.com",
    "name": "John Doe",
    "role": "advocate",
    "hasCompletedOnboarding": false
  },
  "token": "jwt-auth-token"
}
```

## Frontend Implementation

The frontend includes the following components for the invite system:

1. **Admin Invite Management Interface**: 
   - Located at `/admin/invites`
   - Provides controls for creating, viewing, and managing invites
   - Displays token expiration and status information

2. **Invite Form**:
   - Modal component accessible from the admin dashboard
   - Allows admins to specify email and expiration date
   - Generates shareable invite links

3. **Registration Page**:
   - Located at `/register`
   - Accepts token parameter from URL query
   - Validates invite token before allowing registration
   - Captures user details and completes registration process
   - Transitions seamlessly to the onboarding flow

4. **Onboarding Flow Integration**:
   - After successful registration, users are transitioned to the onboarding flow
   - The system tracks onboarding completion through the `hasCompletedOnboarding` user field
   - Endpoints like `/submissions/my` and `/users/:userId/advocate-profile` support new users with default values

## Security Considerations

1. **Token Security**:
   - Invite tokens are randomly generated with sufficient entropy
   - Tokens are verified server-side before allowing registration
   - Expired tokens are automatically invalidated

2. **Admin Authentication**:
   - Only authenticated admins can create invites
   - Admin actions are properly logged for audit purposes

3. **Data Protection**:
   - Email addresses are validated before invite creation
   - Proper foreign key constraints ensure data integrity between Users and Invites tables

## Implementation Notes

1. **Admin Foreign Key Relationship**:
   - The system ensures proper referential integrity between the admin who creates an invite and the Users table
   - A database script was created to fix any inconsistencies in admin user IDs

2. **Email Handling**:
   - The system includes robust handling of duplicate email scenarios
   - Appropriate error messages are shown when attempting to invite an email that already exists

3. **Onboarding Integration**:
   - New endpoints were implemented to support the user onboarding flow
   - The advocate profile endpoint provides default values for new users before their profile is complete

## Future Enhancements

1. **Bulk Invite Feature**: Allow admins to upload a CSV of email addresses for batch invitations
2. **Custom Messages**: Enable admins to include personalized messages with invitations
3. **Invitation Reminders**: Automatically send reminder emails for pending invitations
4. **Role-Specific Invites**: Create different invitation types based on intended user roles
5. **Analytics Dashboard**: Provide metrics on invitation acceptance rates and user conversion 
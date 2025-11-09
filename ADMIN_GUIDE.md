# Admin Panel Guide

This guide explains how to access and use the comprehensive admin panel that has been added to your HeadshotGenius application.

## Accessing the Admin Panel

1. **Set Admin Role**: First, you need to grant admin access to a user account by updating their role in the database:

```sql
UPDATE user_profiles
SET role = 'admin'
WHERE user_id = 'YOUR_USER_ID';
```

Or to make a super admin:

```sql
UPDATE user_profiles
SET role = 'super_admin'
WHERE user_id = 'YOUR_USER_ID';
```

2. **Access URL**: Navigate to `/admin` in your application (e.g., `http://localhost:5173/admin`)

3. **Login**: Log in with your admin-enabled account

## Features Overview

### 1. Dashboard (`/admin`)
The main dashboard provides an overview of your platform:
- **Statistics Cards**: Total users, revenue, credits used, generations, active users, and new users
- **Quick Actions**: Shortcuts to frequently used admin functions
- **Real-time Metrics**: Auto-updating platform statistics

### 2. User Management (`/admin/users`)
Comprehensive user account management:
- **User List**: View all registered users with search and filter
- **Search**: Find users by name or email
- **Role Filter**: Filter by user, admin, or super_admin
- **Credit Adjustment**: Add or deduct credits from any user account with reason tracking
- **Account Status**: Activate or deactivate user accounts
- **User Details**: View profile information, registration date, and last login
- **Pagination**: Browse through large user lists efficiently

**Credit Adjustment**:
- Click the "+" button next to any user
- Enter amount (positive to add, negative to deduct)
- Provide a reason for the adjustment
- System logs all credit changes for audit trail

### 3. Package Management (`/admin/packages`)
Create and manage credit packages:
- **Create Packages**: Define new credit packages with pricing
- **Edit Packages**: Modify existing package details
- **Pricing**: Set prices in both INR and USD
- **Display Order**: Control the order packages appear to users
- **Active/Inactive**: Toggle package visibility
- **Delete Packages**: Remove unused packages

**Package Fields**:
- Name: Package display name (e.g., "Starter Pack")
- Credits: Number of credits in the package
- Price INR: Price in Indian Rupees
- Price USD: Price in US Dollars
- Display Order: Sort order (1, 2, 3, etc.)
- Active: Whether package is visible to users

### 4. Support System (`/admin/support`)
Manage customer support tickets:
- **Ticket Dashboard**: Overview of open, in-progress, resolved, and closed tickets
- **Status Filter**: Filter tickets by status
- **Priority Filter**: Filter by low, medium, high, or urgent priority
- **Ticket Details**: View full conversation history
- **Reply System**: Respond to user tickets with admin replies
- **Status Management**: Update ticket status (open, in progress, waiting for user, resolved, closed)
- **Assignment**: Assign tickets to specific admins
- **Real-time Updates**: Automatic timestamp tracking

**Ticket Statuses**:
- **Open**: New ticket awaiting response
- **In Progress**: Admin is working on the ticket
- **Waiting for User**: Admin replied, waiting for user response
- **Resolved**: Issue resolved
- **Closed**: Ticket closed

### 5. Reports (`/admin/reports`)
Generate and download platform reports:
- **Custom Date Range**: Select start and end dates
- **Metrics Included**:
  - New users registered
  - Revenue from credit purchases
  - Total credits used
  - Number of generations
- **CSV Export**: Download reports for further analysis
- **Quick Reports**: Pre-configured reports (Today, This Month, Last 30 Days)

### 6. Settings (`/admin/settings`)
Configure application settings:
- **Auto-save**: Settings save automatically when changed
- **Categories**:
  - **General**: Site name, maintenance mode
  - **Payment**: Payment gateway configuration
  - **Email**: Email settings
  - **Features**: Feature flags and credit costs
  - **API**: API keys and configurations

**Key Settings**:
- `site_name`: Application name
- `maintenance_mode`: Enable/disable maintenance mode
- `credits_per_generation`: Cost per headshot generation
- `new_user_credits`: Initial credits for new users
- `support_email`: Support contact email

## Security Features

### Role-Based Access Control
- **User**: Regular users (cannot access admin panel)
- **Admin**: Can access all admin features
- **Super Admin**: Full access including sensitive operations

### Audit Logging
All admin actions are logged with:
- Admin user ID
- Action type
- Resource affected
- Timestamp
- Detailed metadata
- IP address

**View Audit Logs**:
```sql
SELECT * FROM admin_audit_logs
ORDER BY created_at DESC
LIMIT 50;
```

### Row Level Security (RLS)
All admin tables have RLS policies ensuring:
- Only admins can access admin data
- Users can only view their own support tickets
- Sensitive settings are admin-only

## Database Tables

### Admin Tables Created:
1. **support_tickets**: Customer support tickets
2. **support_messages**: Ticket conversation messages
3. **site_settings**: Application configuration
4. **admin_audit_logs**: Admin action history

### Modified Tables:
1. **user_profiles**: Added `role`, `is_active`, `last_login_at` columns

## Support System Usage

### Creating Support Tickets (User Side)
Users can create tickets through the support interface. Tickets automatically:
- Generate unique ticket numbers (TKT-1001, TKT-1002, etc.)
- Set initial status to "open"
- Create first message with ticket description
- Track creation timestamp

### Handling Tickets (Admin Side)
1. **View Tickets**: Browse all tickets in the support panel
2. **Filter**: Use status and priority filters to find specific tickets
3. **Open Ticket**: Click a ticket to view full details
4. **Reply**: Type message and click send
5. **Update Status**: Change ticket status as you work on it
6. **Close Ticket**: Mark as resolved or closed when complete

## Best Practices

### User Management
- Always provide a clear reason when adjusting credits
- Review user activity before making status changes
- Use search functionality for large user bases

### Package Management
- Set appropriate display orders for user experience
- Test packages before making them active
- Keep pricing competitive and clear

### Support
- Respond to urgent tickets first
- Update ticket status as you work
- Keep responses clear and helpful
- Close tickets only when issue is fully resolved

### Settings
- Test changes in development before applying to production
- Document any custom settings you add
- Keep backup of settings before major changes

## Troubleshooting

### Cannot Access Admin Panel
- Verify your user has admin or super_admin role
- Check database connection
- Clear browser cache and cookies

### Stats Not Loading
- Check database permissions
- Verify RLS policies are correct
- Check browser console for errors

### Support Tickets Not Visible
- Verify tickets exist in database
- Check RLS policies
- Ensure proper role assignment

## API Functions

The admin panel includes several utility functions:

```typescript
// Check if current user is admin
checkIsAdmin(): Promise<boolean>

// Get user role
getUserRole(): Promise<string | null>

// Log admin action
logAdminAction(actionType, resourceType, resourceId, description, metadata)

// Get all users with filters
getAllUsers(limit, offset, searchTerm, roleFilter)

// Update user credits
updateUserCredits(userId, amount, description)

// Get admin statistics
getAdminStats(): Promise<AdminStats>

// Get/update site settings
getSiteSetting(key): Promise<unknown>
updateSiteSetting(key, value, description)
```

## Future Enhancements

Consider adding:
- Email notifications for support tickets
- Advanced analytics with charts
- Bulk user operations
- Custom report builder
- Admin activity dashboard
- Two-factor authentication for admins
- Scheduled reports via email
- Webhook integrations

## Support

For questions about the admin panel:
1. Check this guide first
2. Review the code comments
3. Check the audit logs for troubleshooting
4. Contact the development team

---

**Security Note**: Always keep admin credentials secure and use strong passwords for admin accounts. Consider implementing two-factor authentication for added security.

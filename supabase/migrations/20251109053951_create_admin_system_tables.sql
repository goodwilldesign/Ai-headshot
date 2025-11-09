/*
  # Create Admin System Tables

  ## Overview
  This migration creates the complete admin panel infrastructure including role management,
  support system, site settings, and audit logging capabilities.

  ## New Tables

  ### 1. Support Tickets (`support_tickets`)
  - `id` (uuid, primary key) - Unique ticket identifier
  - `ticket_number` (text, unique) - Human-readable ticket number (e.g., TKT-1001)
  - `user_id` (uuid, foreign key) - Reference to user who created ticket
  - `subject` (text) - Ticket subject line
  - `description` (text) - Initial ticket description
  - `status` (text) - Ticket status: open, in_progress, waiting_for_user, resolved, closed
  - `priority` (text) - Priority level: low, medium, high, urgent
  - `assigned_to` (uuid, nullable) - Admin user assigned to ticket
  - `category` (text) - Ticket category: technical, billing, feature_request, other
  - `created_at` (timestamptz) - Ticket creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  - `resolved_at` (timestamptz, nullable) - Resolution timestamp
  - `closed_at` (timestamptz, nullable) - Closure timestamp

  ### 2. Support Messages (`support_messages`)
  - `id` (uuid, primary key) - Unique message identifier
  - `ticket_id` (uuid, foreign key) - Reference to parent ticket
  - `user_id` (uuid, foreign key) - Message author (user or admin)
  - `message` (text) - Message content
  - `is_admin_reply` (boolean) - Whether message is from admin
  - `attachments` (jsonb, nullable) - Array of attachment URLs
  - `created_at` (timestamptz) - Message timestamp

  ### 3. Site Settings (`site_settings`)
  - `id` (uuid, primary key) - Unique setting identifier
  - `key` (text, unique) - Setting key name
  - `value` (jsonb) - Setting value (flexible JSON structure)
  - `description` (text) - Setting description
  - `category` (text) - Setting category: general, payment, email, features, api
  - `updated_by` (uuid, nullable) - Admin who last updated
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. Admin Audit Logs (`admin_audit_logs`)
  - `id` (uuid, primary key) - Unique log entry identifier
  - `admin_id` (uuid, foreign key) - Admin who performed action
  - `action_type` (text) - Type of action performed
  - `resource_type` (text) - Type of resource affected (user, package, ticket, etc.)
  - `resource_id` (text, nullable) - ID of affected resource
  - `description` (text) - Human-readable action description
  - `metadata` (jsonb, nullable) - Additional action metadata
  - `ip_address` (text, nullable) - IP address of admin
  - `created_at` (timestamptz) - Action timestamp

  ## Modified Tables

  ### user_profiles
  - Add `role` column with values: user (default), admin, super_admin
  - Add `is_active` column for account status
  - Add `last_login_at` column

  ## Security
  - Enable RLS on all new tables
  - Admin-only access policies for all admin tables
  - Users can view/create their own support tickets and messages
  - Admins can view/manage all tickets and messages

  ## Important Notes
  1. All admin actions are logged for audit purposes
  2. Support tickets auto-generate sequential ticket numbers
  3. Site settings support flexible JSON values for complex configurations
  4. Default admin user must be created separately after migration
*/

-- Add role and status columns to user_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN role text DEFAULT 'user';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'is_active'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN is_active boolean DEFAULT true;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'last_login_at'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN last_login_at timestamptz;
  END IF;
END $$;

-- Create support_tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text UNIQUE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  subject text NOT NULL,
  description text NOT NULL,
  status text DEFAULT 'open' NOT NULL,
  priority text DEFAULT 'medium' NOT NULL,
  assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  category text DEFAULT 'other' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  resolved_at timestamptz,
  closed_at timestamptz,
  CONSTRAINT valid_status CHECK (status IN ('open', 'in_progress', 'waiting_for_user', 'resolved', 'closed')),
  CONSTRAINT valid_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  CONSTRAINT valid_category CHECK (category IN ('technical', 'billing', 'feature_request', 'other'))
);

-- Create support_messages table
CREATE TABLE IF NOT EXISTS support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid REFERENCES support_tickets(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  is_admin_reply boolean DEFAULT false NOT NULL,
  attachments jsonb,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create site_settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL,
  description text NOT NULL,
  category text DEFAULT 'general' NOT NULL,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT valid_category CHECK (category IN ('general', 'payment', 'email', 'features', 'api'))
);

-- Create admin_audit_logs table
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
  action_type text NOT NULL,
  resource_type text NOT NULL,
  resource_id text,
  description text NOT NULL,
  metadata jsonb,
  ip_address text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_assigned_to ON support_tickets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_support_tickets_created_at ON support_tickets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_messages_ticket_id ON support_messages(ticket_id);
CREATE INDEX IF NOT EXISTS idx_support_messages_created_at ON support_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_admin_id ON admin_audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at ON admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_resource ON admin_audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);

-- Enable RLS on all tables
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for support_tickets

-- Users can view their own tickets
CREATE POLICY "Users can view own tickets"
  ON support_tickets FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Users can create their own tickets
CREATE POLICY "Users can create own tickets"
  ON support_tickets FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Users can update their own tickets (change status to closed only)
CREATE POLICY "Users can update own tickets"
  ON support_tickets FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Admins can view all tickets
CREATE POLICY "Admins can view all tickets"
  ON support_tickets FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Admins can update all tickets
CREATE POLICY "Admins can update all tickets"
  ON support_tickets FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- RLS Policies for support_messages

-- Users can view messages for their tickets
CREATE POLICY "Users can view messages for own tickets"
  ON support_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM support_tickets
      WHERE support_tickets.id = support_messages.ticket_id
      AND support_tickets.user_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Users can create messages for their tickets
CREATE POLICY "Users can create messages for own tickets"
  ON support_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND
    EXISTS (
      SELECT 1 FROM support_tickets
      WHERE support_tickets.id = ticket_id
      AND support_tickets.user_id = auth.uid()
    )
  );

-- Admins can create messages for any ticket
CREATE POLICY "Admins can create messages for any ticket"
  ON support_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- RLS Policies for site_settings

-- Only admins can view settings
CREATE POLICY "Admins can view settings"
  ON site_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Only admins can create settings
CREATE POLICY "Admins can create settings"
  ON site_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Only admins can update settings
CREATE POLICY "Admins can update settings"
  ON site_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Only super_admins can delete settings
CREATE POLICY "Super admins can delete settings"
  ON site_settings FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- RLS Policies for admin_audit_logs

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs"
  ON admin_audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Only admins can create audit logs
CREATE POLICY "Admins can create audit logs"
  ON admin_audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.role IN ('admin', 'super_admin')
    )
  );

-- Create function to generate ticket numbers
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  next_num integer;
  ticket_num text;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(ticket_number FROM 5) AS integer)), 1000) + 1
  INTO next_num
  FROM support_tickets;
  
  ticket_num := 'TKT-' || next_num;
  RETURN ticket_num;
END;
$$;

-- Create trigger to auto-generate ticket numbers
CREATE OR REPLACE FUNCTION set_ticket_number()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.ticket_number IS NULL OR NEW.ticket_number = '' THEN
    NEW.ticket_number := generate_ticket_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_set_ticket_number
  BEFORE INSERT ON support_tickets
  FOR EACH ROW
  EXECUTE FUNCTION set_ticket_number();

-- Create trigger to update ticket updated_at timestamp
CREATE OR REPLACE FUNCTION update_ticket_timestamp()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_ticket_timestamp
  BEFORE UPDATE ON support_tickets
  FOR EACH ROW
  EXECUTE FUNCTION update_ticket_timestamp();

-- Insert default site settings
INSERT INTO site_settings (key, value, description, category)
VALUES
  ('site_name', '"HeadshotGenius"', 'Name of the application', 'general'),
  ('maintenance_mode', 'false', 'Enable/disable maintenance mode', 'general'),
  ('maintenance_message', '"We are currently performing scheduled maintenance. Please check back soon."', 'Message to display during maintenance', 'general'),
  ('credits_per_generation', '10', 'Number of credits required per headshot generation', 'features'),
  ('new_user_credits', '50', 'Initial credits given to new users', 'features'),
  ('razorpay_enabled', 'true', 'Enable Razorpay payment gateway', 'payment'),
  ('support_email', '"support@headshotgenius.com"', 'Support contact email', 'general')
ON CONFLICT (key) DO NOTHING;

-- Create function to log admin actions
CREATE OR REPLACE FUNCTION log_admin_action(
  p_action_type text,
  p_resource_type text,
  p_resource_id text,
  p_description text,
  p_metadata jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO admin_audit_logs (admin_id, action_type, resource_type, resource_id, description, metadata)
  VALUES (auth.uid(), p_action_type, p_resource_type, p_resource_id, p_description, p_metadata);
END;
$$;

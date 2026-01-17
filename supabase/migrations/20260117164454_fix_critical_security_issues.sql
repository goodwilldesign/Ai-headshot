/*
  # Fix Critical Security Issues

  ## Critical Security Fixes
  1. **Remove dangerous RLS policies** that allow anonymous unrestricted access
  2. **Add missing indexes on foreign keys** for better query performance
  3. **Optimize RLS policies** to use `(select auth.uid())` instead of `auth.uid()`
  4. **Fix function search paths** to be immutable

  ## Changes Made
  
  ### 1. Remove Dangerous Anonymous Access Policies
  - Drop policies that allow anonymous users unrestricted access to headshot_generations
  
  ### 2. Add Missing Foreign Key Indexes
  - credit_transactions.generation_id
  - payment_orders.package_id
  - site_settings.updated_by
  - support_messages.user_id
  
  ### 3. Optimize All RLS Policies
  - Replace `auth.uid()` with `(select auth.uid())` for better performance
  
  ### 4. Fix Function Search Paths
  - Set immutable search_path on all functions
*/

-- ============================================================================
-- 1. REMOVE DANGEROUS ANONYMOUS ACCESS POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "Allow status updates" ON headshot_generations;
DROP POLICY IF EXISTS "Anyone can create headshot generation" ON headshot_generations;

-- ============================================================================
-- 2. ADD MISSING FOREIGN KEY INDEXES
-- ============================================================================

-- Index for credit_transactions.generation_id
CREATE INDEX IF NOT EXISTS idx_credit_transactions_generation_id 
  ON credit_transactions(generation_id);

-- Index for payment_orders.package_id
CREATE INDEX IF NOT EXISTS idx_payment_orders_package_id 
  ON payment_orders(package_id);

-- Index for site_settings.updated_by
CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by 
  ON site_settings(updated_by);

-- Index for support_messages.user_id
CREATE INDEX IF NOT EXISTS idx_support_messages_user_id 
  ON support_messages(user_id);

-- ============================================================================
-- 3. OPTIMIZE RLS POLICIES - Replace auth.uid() with (select auth.uid())
-- ============================================================================

-- Drop and recreate headshot_generations policies with optimized auth checks
DROP POLICY IF EXISTS "Users can view own generations" ON headshot_generations;
DROP POLICY IF EXISTS "Users can insert own generations" ON headshot_generations;
DROP POLICY IF EXISTS "Users can update own generations" ON headshot_generations;
DROP POLICY IF EXISTS "Users can delete own generations" ON headshot_generations;

CREATE POLICY "Users can view own generations"
  ON headshot_generations
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own generations"
  ON headshot_generations
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own generations"
  ON headshot_generations
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own generations"
  ON headshot_generations
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Optimize user_configuration_presets policies
DROP POLICY IF EXISTS "Users can view own presets" ON user_configuration_presets;
DROP POLICY IF EXISTS "Users can create own presets" ON user_configuration_presets;
DROP POLICY IF EXISTS "Users can update own presets" ON user_configuration_presets;
DROP POLICY IF EXISTS "Users can delete own presets" ON user_configuration_presets;

CREATE POLICY "Users can view own presets"
  ON user_configuration_presets
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can create own presets"
  ON user_configuration_presets
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own presets"
  ON user_configuration_presets
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own presets"
  ON user_configuration_presets
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- Optimize user_credits policies
DROP POLICY IF EXISTS "Users can view own credits" ON user_credits;
DROP POLICY IF EXISTS "Users can insert own credits" ON user_credits;
DROP POLICY IF EXISTS "Users can update own credits" ON user_credits;

CREATE POLICY "Users can view own credits"
  ON user_credits
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own credits"
  ON user_credits
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own credits"
  ON user_credits
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Optimize credit_transactions policies
DROP POLICY IF EXISTS "Users can view own transactions" ON credit_transactions;
DROP POLICY IF EXISTS "Users can insert own transactions" ON credit_transactions;

CREATE POLICY "Users can view own transactions"
  ON credit_transactions
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own transactions"
  ON credit_transactions
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- Optimize payment_orders policies
DROP POLICY IF EXISTS "Users can view own payment orders" ON payment_orders;
DROP POLICY IF EXISTS "Users can insert own payment orders" ON payment_orders;
DROP POLICY IF EXISTS "Users can update own payment orders" ON payment_orders;

CREATE POLICY "Users can view own payment orders"
  ON payment_orders
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own payment orders"
  ON payment_orders
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own payment orders"
  ON payment_orders
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- Optimize support_tickets policies
DROP POLICY IF EXISTS "Users can view own tickets" ON support_tickets;
DROP POLICY IF EXISTS "Admins can view all tickets" ON support_tickets;
DROP POLICY IF EXISTS "Users can create own tickets" ON support_tickets;
DROP POLICY IF EXISTS "Users can update own tickets" ON support_tickets;
DROP POLICY IF EXISTS "Admins can update all tickets" ON support_tickets;

CREATE POLICY "Users can view own tickets"
  ON support_tickets
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Admins can view all tickets"
  ON support_tickets
  FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Users can create own tickets"
  ON support_tickets
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own tickets"
  ON support_tickets
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Admins can update all tickets"
  ON support_tickets
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Optimize support_messages policies
DROP POLICY IF EXISTS "Users can view messages for own tickets" ON support_messages;
DROP POLICY IF EXISTS "Users can create messages for own tickets" ON support_messages;
DROP POLICY IF EXISTS "Admins can create messages for any ticket" ON support_messages;

CREATE POLICY "Users can view messages for own tickets"
  ON support_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM support_tickets 
      WHERE support_tickets.id = support_messages.ticket_id 
      AND support_tickets.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Users can create messages for own tickets"
  ON support_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM support_tickets 
      WHERE support_tickets.id = support_messages.ticket_id 
      AND support_tickets.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Admins can create messages for any ticket"
  ON support_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

-- Optimize site_settings policies
DROP POLICY IF EXISTS "Admins can view settings" ON site_settings;
DROP POLICY IF EXISTS "Admins can create settings" ON site_settings;
DROP POLICY IF EXISTS "Admins can update settings" ON site_settings;
DROP POLICY IF EXISTS "Super admins can delete settings" ON site_settings;

CREATE POLICY "Admins can view settings"
  ON site_settings
  FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can create settings"
  ON site_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update settings"
  ON site_settings
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Super admins can delete settings"
  ON site_settings
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = (select auth.uid()) 
      AND role = 'super_admin'
    )
  );

-- Optimize admin_audit_logs policies
DROP POLICY IF EXISTS "Admins can view audit logs" ON admin_audit_logs;
DROP POLICY IF EXISTS "Admins can create audit logs" ON admin_audit_logs;

CREATE POLICY "Admins can view audit logs"
  ON admin_audit_logs
  FOR SELECT
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can create audit logs"
  ON admin_audit_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

-- Optimize user_profiles policies
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;

CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- ============================================================================
-- 4. FIX FUNCTION SEARCH PATHS
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION initialize_user_credits()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO user_credits (user_id, total_credits, used_credits, available_credits)
  VALUES (NEW.id, 0, 0, 0)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_number TEXT;
  counter INTEGER;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(ticket_number FROM 6) AS INTEGER)), 0) + 1
  INTO counter
  FROM support_tickets;
  
  new_number := 'TICK-' || LPAD(counter::TEXT, 6, '0');
  RETURN new_number;
END;
$$;

CREATE OR REPLACE FUNCTION set_ticket_number()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.ticket_number IS NULL THEN
    NEW.ticket_number := generate_ticket_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION update_ticket_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE support_tickets
  SET updated_at = now()
  WHERE id = NEW.ticket_id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION log_admin_action()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO admin_audit_logs (
    admin_id,
    action_type,
    resource_type,
    resource_id,
    details
  ) VALUES (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    NEW.id,
    jsonb_build_object('changes', to_jsonb(NEW))
  );
  RETURN NEW;
END;
$$;

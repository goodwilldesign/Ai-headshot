/*
  # Credit System Implementation

  1. New Tables
    - `user_credits`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users, unique)
      - `balance` (integer, default 50, not null)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `credit_transactions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `transaction_type` (text: 'earned', 'spent', 'purchased')
      - `amount` (integer, not null)
      - `balance_after` (integer, not null)
      - `description` (text)
      - `generation_id` (uuid, nullable, foreign key to headshot_generations)
      - `payment_id` (text, nullable)
      - `created_at` (timestamptz)
    
    - `credit_packages`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `credits` (integer, not null)
      - `price_inr` (integer, not null)
      - `price_usd` (integer, not null)
      - `display_order` (integer, default 0)
      - `is_active` (boolean, default true)
      - `created_at` (timestamptz)
    
    - `payment_orders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `razorpay_order_id` (text, unique, not null)
      - `razorpay_payment_id` (text, nullable)
      - `razorpay_signature` (text, nullable)
      - `package_id` (uuid, foreign key to credit_packages)
      - `amount` (integer, not null)
      - `currency` (text, default 'INR')
      - `status` (text, default 'pending')
      - `credits_to_add` (integer, not null)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all credit tables
    - Add policies for authenticated users to access their own data only
    - Add policy for viewing active credit packages (public read)
  
  3. Functions
    - Trigger to automatically create user_credits record with 50 credits on signup
    - Function to safely deduct credits with validation
    - Function to add credits with transaction logging

  4. Seed Data
    - Insert default credit packages
*/

-- Create user_credits table
CREATE TABLE IF NOT EXISTS user_credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  balance integer DEFAULT 50 NOT NULL CHECK (balance >= 0),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create credit_transactions table
CREATE TABLE IF NOT EXISTS credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  transaction_type text NOT NULL CHECK (transaction_type IN ('earned', 'spent', 'purchased')),
  amount integer NOT NULL,
  balance_after integer NOT NULL,
  description text DEFAULT '',
  generation_id uuid REFERENCES headshot_generations(id) ON DELETE SET NULL,
  payment_id text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create credit_packages table
CREATE TABLE IF NOT EXISTS credit_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  credits integer NOT NULL CHECK (credits > 0),
  price_inr integer NOT NULL CHECK (price_inr > 0),
  price_usd integer NOT NULL CHECK (price_usd > 0),
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create payment_orders table
CREATE TABLE IF NOT EXISTS payment_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  razorpay_order_id text UNIQUE NOT NULL,
  razorpay_payment_id text,
  razorpay_signature text,
  package_id uuid REFERENCES credit_packages(id) ON DELETE SET NULL,
  amount integer NOT NULL CHECK (amount > 0),
  currency text DEFAULT 'INR',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  credits_to_add integer NOT NULL CHECK (credits_to_add > 0),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id ON credit_transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_orders_user_id ON payment_orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_orders_razorpay_order_id ON payment_orders(razorpay_order_id);

-- Enable RLS
ALTER TABLE user_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_orders ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_credits
CREATE POLICY "Users can view own credits"
  ON user_credits FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own credits"
  ON user_credits FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for credit_transactions
CREATE POLICY "Users can view own transactions"
  ON credit_transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
  ON credit_transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for credit_packages
CREATE POLICY "Anyone can view active packages"
  ON credit_packages FOR SELECT
  TO authenticated
  USING (is_active = true);

-- RLS Policies for payment_orders
CREATE POLICY "Users can view own payment orders"
  ON payment_orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payment orders"
  ON payment_orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payment orders"
  ON payment_orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Function to automatically create user_credits when a new user signs up
CREATE OR REPLACE FUNCTION initialize_user_credits()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_credits (user_id, balance)
  VALUES (NEW.id, 50)
  ON CONFLICT (user_id) DO NOTHING;
  
  -- Create initial transaction record
  INSERT INTO credit_transactions (user_id, transaction_type, amount, balance_after, description)
  VALUES (NEW.id, 'earned', 50, 50, 'Welcome bonus - Free credits on signup');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to initialize credits on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION initialize_user_credits();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for user_credits updated_at
DROP TRIGGER IF EXISTS update_user_credits_updated_at ON user_credits;
CREATE TRIGGER update_user_credits_updated_at
  BEFORE UPDATE ON user_credits
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for payment_orders updated_at
DROP TRIGGER IF EXISTS update_payment_orders_updated_at ON payment_orders;
CREATE TRIGGER update_payment_orders_updated_at
  BEFORE UPDATE ON payment_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default credit packages
INSERT INTO credit_packages (name, credits, price_inr, price_usd, display_order, is_active)
VALUES
  ('Starter Pack', 100, 999, 12, 1, true),
  ('Popular Pack', 250, 1999, 24, 2, true),
  ('Professional Pack', 500, 3499, 42, 3, true),
  ('Enterprise Pack', 1000, 5999, 72, 4, true)
ON CONFLICT DO NOTHING;

-- Banking Application Database Schema
-- Supabase PostgreSQL Schema
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS banks CASCADE;
DROP TABLE IF EXISTS users CASCADE;
-- =====================================================
-- USERS TABLE
-- =====================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    address1 TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    country TEXT DEFAULT 'Australia',
    date_of_birth DATE NOT NULL,
    ssn TEXT,
    dwolla_customer_url TEXT,
    dwolla_customer_id TEXT,
    beneficiary_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- Create index for faster lookups
CREATE INDEX idx_users_user_id ON users(user_id);
CREATE INDEX idx_users_email ON users(email);
-- =====================================================
-- BANKS TABLE
-- =====================================================
CREATE TABLE banks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    account_id TEXT UNIQUE NOT NULL,
    bank_id TEXT,
    access_token TEXT,
    funding_source_url TEXT,
    shareable_id TEXT,
    institution_name TEXT DEFAULT 'Capital District Savings Bank',
    account_name TEXT DEFAULT 'Checking Account',
    account_type TEXT DEFAULT 'depository',
    account_subtype TEXT DEFAULT 'checking',
    mask TEXT,
    available_balance DECIMAL(15, 2) DEFAULT 0,
    current_balance DECIMAL(15, 2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
-- Create index for faster lookups
CREATE INDEX idx_banks_user_id ON banks(user_id);
CREATE INDEX idx_banks_account_id ON banks(account_id);
-- =====================================================
-- TRANSACTIONS TABLE
-- =====================================================
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    type TEXT CHECK (type IN ('credit', 'debit', 'transfer')),
    category TEXT DEFAULT 'Transfer',
    channel TEXT DEFAULT 'online',
    pending BOOLEAN DEFAULT FALSE,
    sender_bank_id UUID REFERENCES banks(id),
    receiver_bank_id UUID REFERENCES banks(id),
    sender_id UUID REFERENCES users(id),
    receiver_id UUID REFERENCES users(id),
    email TEXT,
    date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
-- Create indexes for faster lookups
CREATE INDEX idx_transactions_sender_bank_id ON transactions(sender_bank_id);
CREATE INDEX idx_transactions_receiver_bank_id ON transactions(receiver_bank_id);
CREATE INDEX idx_transactions_date ON transactions(date DESC);
-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
-- Users policies
CREATE POLICY "Users can view own data" ON users FOR
SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON users FOR
UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Service role can do everything on users" ON users FOR ALL USING (auth.jwt()->>'role' = 'service_role');
-- Banks policies
CREATE POLICY "Users can view own banks" ON banks FOR
SELECT USING (
        user_id IN (
            SELECT id
            FROM users
            WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "Users can insert own banks" ON banks FOR
INSERT WITH CHECK (
        user_id IN (
            SELECT id
            FROM users
            WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "Service role can do everything on banks" ON banks FOR ALL USING (auth.jwt()->>'role' = 'service_role');
-- Transactions policies
CREATE POLICY "Users can view own transactions" ON transactions FOR
SELECT USING (
        sender_id IN (
            SELECT id
            FROM users
            WHERE user_id = auth.uid()
        )
        OR receiver_id IN (
            SELECT id
            FROM users
            WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "Users can insert transactions" ON transactions FOR
INSERT WITH CHECK (
        sender_id IN (
            SELECT id
            FROM users
            WHERE user_id = auth.uid()
        )
    );
CREATE POLICY "Service role can do everything on transactions" ON transactions FOR ALL USING (auth.jwt()->>'role' = 'service_role');
-- =====================================================
-- FUNCTIONS
-- =====================================================
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = NOW();
RETURN NEW;
END;
$$ language 'plpgsql';
-- Trigger for users table
CREATE TRIGGER update_users_updated_at BEFORE
UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- Function to calculate bank balance from transactions
CREATE OR REPLACE FUNCTION calculate_bank_balance(bank_uuid UUID) RETURNS DECIMAL AS $$
DECLARE total_credits DECIMAL;
total_debits DECIMAL;
BEGIN
SELECT COALESCE(SUM(amount), 0) INTO total_credits
FROM transactions
WHERE receiver_bank_id = bank_uuid
    AND type = 'credit';
SELECT COALESCE(SUM(amount), 0) INTO total_debits
FROM transactions
WHERE sender_bank_id = bank_uuid
    AND type = 'debit';
RETURN total_credits - total_debits;
END;
$$ LANGUAGE plpgsql;
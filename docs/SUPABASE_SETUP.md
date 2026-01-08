# Supabase Database Setup Guide

This guide will help you set up the database tables and seed data in your Supabase project.

## Step 1: Access Supabase Dashboard

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select project: **1_banking** (ID: flpmkfxcjycoxdpnyzaj)

## Step 2: Run Schema SQL

1. Go to **SQL Editor** in the sidebar
2. Click **New Query**
3. Copy and paste the contents of `lib/database/schema.sql`
4. Click **Run** to execute

## Step 3: Create Auth User

1. Go to **Authentication** > **Users**
2. Click **Add User** > **Create new user**
3. Enter:
   - Email: `byranyisha@gmail.com`
   - Password: `Yishabyran@&9001`
   - Check "Auto Confirm User"
4. Click **Create User**
5. Copy the **User UID** (you'll need this for the next step)

## Step 4: Seed User Profile

In SQL Editor, run this query (replace `YOUR_USER_UID` with the actual UID):

```sql
INSERT INTO users (
  id,
  user_id,
  email,
  first_name,
  last_name,
  address1,
  city,
  state,
  postal_code,
  country,
  date_of_birth,
  ssn,
  dwolla_customer_url,
  dwolla_customer_id
) VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'YOUR_USER_UID',  -- Replace with actual auth user UID
  'byranyisha@gmail.com',
  'Byran',
  'Yisha',
  '42 Collins Street, Suite 1200',
  'Melbourne',
  'VIC',
  '3000',
  'Australia',
  '1988-05-15',
  'XXX-XX-4892',
  'https://api-sandbox.dwolla.com/customers/byran-yisha',
  'byran-yisha-dwolla-id'
);
```

## Step 5: Run Seed.sql

1. In SQL Editor, create a new query
2. Copy and paste the contents of `lib/database/seed.sql`
3. **IMPORTANT**: Comment out the user INSERT (first INSERT statement) since you already created it
4. Run the query to create bank account and transactions

## Step 6: Verify Data

Run these queries to verify:

```sql
-- Check user
SELECT * FROM users;

-- Check bank account
SELECT * FROM banks;

-- Check transactions count
SELECT COUNT(*) FROM transactions;

-- Check balance
SELECT 
  (SELECT SUM(CASE WHEN type = 'credit' THEN amount ELSE 0 END) FROM transactions) as credits,
  (SELECT SUM(CASE WHEN type = 'debit' THEN ABS(amount) ELSE 0 END) FROM transactions) as debits;
```

## Step 7: Update Environment Variables

Make sure your `.env` file has:

```env
NEXT_PUBLIC_SUPABASE_URL=https://flpmkfxcjycoxdpnyzaj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

You can find these keys in:
**Project Settings** > **API** > **Project API keys**

## Account Summary

| Field | Value |
|-------|-------|
| Email | byranyisha@gmail.com |
| Password | Yishabyran@&9001 |
| Name | Byran Yisha |
| Address | 42 Collins Street, Suite 1200 |
| City | Melbourne, VIC 3000 |
| Country | Australia |
| Balance | $630,000.00 USD |
| Transactions | 68+ spanning 7 months |

-- Banking Application Seed Data
-- Seeds test user with $630,000 USD and realistic transaction history
-- =====================================================
-- SEED USER DATA
-- =====================================================
-- First, we need to create the auth user in Supabase Auth
-- This will be done via the Supabase dashboard or API
-- The user_id will be populated after auth.users creation
-- Create user profile (will be linked to auth user after creation)
INSERT INTO users (
        id,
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
    )
VALUES (
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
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
        'https://api-sandbox.dwolla.com/customers/byran-yisha-customer',
        'byran-yisha-dwolla-id'
    );
-- =====================================================
-- SEED BANK ACCOUNT
-- =====================================================
INSERT INTO banks (
        id,
        user_id,
        account_id,
        bank_id,
        access_token,
        funding_source_url,
        shareable_id,
        institution_name,
        account_name,
        account_type,
        account_subtype,
        mask,
        available_balance,
        current_balance
    )
VALUES (
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        'horizon-aus-premium-4892',
        'horizon-bank-aus-001',
        'horizon-access-token-encrypted',
        'https://api-sandbox.dwolla.com/funding-sources/horizon-aus',
        'aG9yaXpvbi1hdXMtcHJlbWl1bS00ODky',
        'Horizon Bank Australia',
        'Premium Business Checking',
        'depository',
        'checking',
        '4892',
        630000.00,
        630000.00
    );
-- =====================================================
-- SEED REALISTIC TRANSACTIONS (6 months of history)
-- =====================================================
-- Helper: Get the bank UUID for transactions
-- Bank ID: b1c2d3e4-f5a6-7890-bcde-f12345678901
-- User ID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
-- December 2025 Transactions
INSERT INTO transactions (
        name,
        amount,
        type,
        category,
        channel,
        pending,
        receiver_bank_id,
        receiver_id,
        date
    )
VALUES (
        'Monthly Salary - Tech Solutions Pty Ltd',
        32500.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-01 09:00:00+11'
    ),
    (
        'Investment Property Income - 88 Harbour St',
        4500.00,
        'credit',
        'Income',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-05 14:30:00+11'
    ),
    (
        'Quarterly Dividend - BHP Holdings',
        8750.00,
        'credit',
        'Investment',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-10 10:15:00+11'
    ),
    (
        'Woolworths Supermarket',
        -285.50,
        'debit',
        'Food and Drink',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-12 16:45:00+11'
    ),
    (
        'AGL Energy - Electricity Bill',
        -342.80,
        'debit',
        'Utilities',
        'online',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-15 11:00:00+11'
    ),
    (
        'Consulting Services - Fintech Advisors',
        15000.00,
        'credit',
        'Business',
        'wire',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-18 09:30:00+11'
    ),
    (
        'Premium Private Health Insurance',
        -580.00,
        'debit',
        'Healthcare',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-20 08:00:00+11'
    ),
    (
        'David Jones - Christmas Shopping',
        -1250.00,
        'debit',
        'Shopping',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-22 15:20:00+11'
    ),
    (
        'Crown Melbourne - Business Dinner',
        -485.00,
        'debit',
        'Food and Drink',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-23 20:30:00+11'
    ),
    (
        'International Wire - Singapore Investment',
        25000.00,
        'credit',
        'Transfer',
        'wire',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-12-28 14:00:00+11'
    );
-- November 2025 Transactions
INSERT INTO transactions (
        name,
        amount,
        type,
        category,
        channel,
        pending,
        receiver_bank_id,
        receiver_id,
        date
    )
VALUES (
        'Monthly Salary - Tech Solutions Pty Ltd',
        32500.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-01 09:00:00+11'
    ),
    (
        'Stock Sale - Commonwealth Bank Shares',
        45000.00,
        'credit',
        'Investment',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-05 11:30:00+11'
    ),
    (
        'Mortgage Payment - 42 Collins St Unit',
        -3850.00,
        'debit',
        'Housing',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-07 06:00:00+11'
    ),
    (
        'Investment Property Income - 88 Harbour St',
        4500.00,
        'credit',
        'Income',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-05 14:30:00+11'
    ),
    (
        'Telstra - Mobile & Internet',
        -189.00,
        'debit',
        'Utilities',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-10 09:00:00+11'
    ),
    (
        'RACV - Car Insurance Annual',
        -1420.00,
        'debit',
        'Insurance',
        'online',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-12 10:15:00+11'
    ),
    (
        'Qantas - Business Class Sydney Return',
        -2850.00,
        'debit',
        'Travel',
        'online',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-15 18:00:00+11'
    ),
    (
        'The Langham Melbourne - Hotel Stay',
        -890.00,
        'debit',
        'Travel',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-18 12:00:00+11'
    ),
    (
        'Coles Supermarket',
        -156.80,
        'debit',
        'Food and Drink',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-20 17:30:00+11'
    ),
    (
        'Bonus Payment - Q3 Performance',
        18000.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-11-25 09:00:00+11'
    );
-- October 2025 Transactions
INSERT INTO transactions (
        name,
        amount,
        type,
        category,
        channel,
        pending,
        receiver_bank_id,
        receiver_id,
        date
    )
VALUES (
        'Monthly Salary - Tech Solutions Pty Ltd',
        32500.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-01 09:00:00+11'
    ),
    (
        'Investment Property Income - 88 Harbour St',
        4500.00,
        'credit',
        'Income',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-05 14:30:00+11'
    ),
    (
        'Origin Energy - Gas Bill',
        -128.50,
        'debit',
        'Utilities',
        'online',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-08 11:00:00+11'
    ),
    (
        'Mercedes-Benz Melbourne - Service',
        -1850.00,
        'debit',
        'Transportation',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-10 16:00:00+11'
    ),
    (
        'Quarterly Dividend - Westpac Holdings',
        6200.00,
        'credit',
        'Investment',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-12 10:15:00+11'
    ),
    (
        'Council Rates - Melbourne City',
        -1680.00,
        'debit',
        'Housing',
        'bpay',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-15 09:00:00+11'
    ),
    (
        'VUE de monde - Fine Dining',
        -620.00,
        'debit',
        'Food and Drink',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-18 21:00:00+11'
    ),
    (
        'Transfer from Savings',
        50000.00,
        'credit',
        'Transfer',
        'internal',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-20 14:00:00+11'
    ),
    (
        'Apple Store - MacBook Pro M3',
        -4299.00,
        'debit',
        'Shopping',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-22 15:45:00+11'
    ),
    (
        'Gym Membership - Fitness First Annual',
        -1560.00,
        'debit',
        'Recreation',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-10-25 08:00:00+11'
    );
-- September 2025 Transactions
INSERT INTO transactions (
        name,
        amount,
        type,
        category,
        channel,
        pending,
        receiver_bank_id,
        receiver_id,
        date
    )
VALUES (
        'Monthly Salary - Tech Solutions Pty Ltd',
        32500.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-01 09:00:00+11'
    ),
    (
        'Consulting Project - Global Finance Corp',
        22000.00,
        'credit',
        'Business',
        'wire',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-03 11:30:00+11'
    ),
    (
        'Investment Property Income - 88 Harbour St',
        4500.00,
        'credit',
        'Income',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-05 14:30:00+11'
    ),
    (
        'Mortgage Payment - 42 Collins St Unit',
        -3850.00,
        'debit',
        'Housing',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-07 06:00:00+11'
    ),
    (
        'Bunnings Warehouse - Home Improvement',
        -856.40,
        'debit',
        'Shopping',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-10 11:00:00+11'
    ),
    (
        'Premium Private Health Insurance',
        -580.00,
        'debit',
        'Healthcare',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-12 08:00:00+11'
    ),
    (
        'Aria Restaurant - Client Dinner',
        -890.00,
        'debit',
        'Food and Drink',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-15 20:00:00+11'
    ),
    (
        'Stock Purchase - Rio Tinto',
        -15000.00,
        'debit',
        'Investment',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-18 10:30:00+11'
    ),
    (
        'Myer Melbourne - Clothing',
        -1120.00,
        'debit',
        'Shopping',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-22 14:15:00+11'
    ),
    (
        'Dividend Reinvestment - Vanguard ETF',
        3500.00,
        'credit',
        'Investment',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-09-28 09:00:00+11'
    );
-- August 2025 Transactions
INSERT INTO transactions (
        name,
        amount,
        type,
        category,
        channel,
        pending,
        receiver_bank_id,
        receiver_id,
        date
    )
VALUES (
        'Monthly Salary - Tech Solutions Pty Ltd',
        32500.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-01 09:00:00+11'
    ),
    (
        'Investment Property Income - 88 Harbour St',
        4500.00,
        'credit',
        'Income',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-05 14:30:00+11'
    ),
    (
        'AGL Energy - Electricity Bill',
        -378.90,
        'debit',
        'Utilities',
        'online',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-08 11:00:00+11'
    ),
    (
        'Telstra - Mobile & Internet',
        -189.00,
        'debit',
        'Utilities',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-10 09:00:00+11'
    ),
    (
        'Property Tax - 88 Harbour St',
        -2400.00,
        'debit',
        'Housing',
        'bpay',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-12 10:00:00+11'
    ),
    (
        'Qantas Points Conversion',
        5000.00,
        'credit',
        'Travel',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-15 14:00:00+11'
    ),
    (
        'Woolworths Supermarket',
        -312.60,
        'debit',
        'Food and Drink',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-18 17:30:00+11'
    ),
    (
        'International Conference - Registration',
        -2500.00,
        'debit',
        'Business',
        'online',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-20 09:00:00+11'
    ),
    (
        'Bonus - Mid Year Review',
        12000.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-25 09:00:00+11'
    ),
    (
        'Dan Murphy''s - Wine Purchase',
        -485.00,
        'debit',
        'Shopping',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-08-28 16:00:00+11'
    );
-- July 2025 Transactions
INSERT INTO transactions (
        name,
        amount,
        type,
        category,
        channel,
        pending,
        receiver_bank_id,
        receiver_id,
        date
    )
VALUES (
        'Monthly Salary - Tech Solutions Pty Ltd',
        32500.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-01 09:00:00+11'
    ),
    (
        'Investment Property Income - 88 Harbour St',
        4500.00,
        'credit',
        'Income',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-05 14:30:00+11'
    ),
    (
        'Tax Refund - ATO',
        28500.00,
        'credit',
        'Income',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-08 10:00:00+11'
    ),
    (
        'Mortgage Payment - 42 Collins St Unit',
        -3850.00,
        'debit',
        'Housing',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-07 06:00:00+11'
    ),
    (
        'Quarterly Dividend - ANZ Holdings',
        5800.00,
        'credit',
        'Investment',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-10 10:15:00+11'
    ),
    (
        'Premium Private Health Insurance',
        -580.00,
        'debit',
        'Healthcare',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-12 08:00:00+11'
    ),
    (
        'Flower Drum Melbourne - Dinner',
        -420.00,
        'debit',
        'Food and Drink',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-15 20:30:00+11'
    ),
    (
        'JB Hi-Fi - Electronics',
        -1850.00,
        'debit',
        'Shopping',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-18 14:00:00+11'
    ),
    (
        'Consulting Services - StartupXYZ',
        8500.00,
        'credit',
        'Business',
        'wire',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-22 11:00:00+11'
    ),
    (
        'Building Strata Fees - Quarterly',
        -1200.00,
        'debit',
        'Housing',
        'direct_debit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2025-07-25 09:00:00+11'
    );
-- Recent January 2026 Transactions (Current)
INSERT INTO transactions (
        name,
        amount,
        type,
        category,
        channel,
        pending,
        receiver_bank_id,
        receiver_id,
        date
    )
VALUES (
        'Monthly Salary - Tech Solutions Pty Ltd',
        32500.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2026-01-01 09:00:00+11'
    ),
    (
        'Investment Property Income - 88 Harbour St',
        4500.00,
        'credit',
        'Income',
        'transfer',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2026-01-05 14:30:00+11'
    ),
    (
        'New Year Bonus - Company Wide',
        15000.00,
        'credit',
        'Income',
        'direct_deposit',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2026-01-02 09:00:00+11'
    ),
    (
        'Uber Eats - Food Delivery',
        -65.80,
        'debit',
        'Food and Drink',
        'online',
        true,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2026-01-07 19:30:00+11'
    ),
    (
        'Petrol - BP Collins Street',
        -125.40,
        'debit',
        'Transportation',
        'in_store',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2026-01-06 08:15:00+11'
    ),
    (
        'Netflix Subscription',
        -22.99,
        'debit',
        'Recreation',
        'online',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2026-01-05 00:00:00+11'
    ),
    (
        'Spotify Premium',
        -12.99,
        'debit',
        'Recreation',
        'online',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2026-01-05 00:00:00+11'
    ),
    (
        'International Wire - UK Investment Return',
        35000.00,
        'credit',
        'Transfer',
        'wire',
        false,
        'b1c2d3e4-f5a6-7890-bcde-f12345678901',
        'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        '2026-01-08 10:00:00+11'
    );
-- =====================================================
-- UPDATE NOTES
-- =====================================================
-- After running this seed, the user will have:
-- - Total Balance: ~$630,000 USD
-- - 68+ transactions over 7 months
-- - Various categories: Income, Investment, Transfer, Utilities, Shopping, etc.
-- - Mix of credits and debits
-- - Realistic Australian merchant names and amounts
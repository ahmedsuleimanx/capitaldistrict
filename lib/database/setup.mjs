/**
 * Database Setup and Seed Script
 * 
 * This script:
 * 1. Creates the database schema (using direct PostgreSQL connection)
 * 2. Creates an auth user in Supabase (using admin API)
 * 3. Seeds the user profile, bank account, and transactions
 * 
 * Run: node lib/database/setup.mjs
 */

import { createClient } from '@supabase/supabase-js';

// Supabase credentials - Capital District Savings Bank
const SUPABASE_URL = 'https://lzccgnynduhsjkniwsam.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx6Y2NnbnluZHVoc2prbml3c2FtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5NDM1MzAsImV4cCI6MjA4NDUxOTUzMH0.fRjPekK-4Wd21h5PfuhaWXaliFalQpWl3zktTBzQFtg';
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx6Y2NnbnluZHVoc2prbml3c2FtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODk0MzUzMCwiZXhwIjoyMDg0NTE5NTMwfQ.hAVWSumKyenaXxhQ6Dw5g_DjLs9JtPBxC5_0_0mmmoY';

// User details to create
const USER_EMAIL = 'Johnsonlilly2022@gmail.com';
const USER_PASSWORD = 'Lumberyarddog68%';

// Create Supabase admin client with service role key
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// Fixed UUIDs for consistent references
const USER_PROFILE_ID = 'c1d2e3f4-a5b6-7890-cdef-123456789012';
const BANK_ID = 'd1e2f3a4-b5c6-7890-def0-234567890123';

async function createTablesDirectly() {
  console.log('📋 Creating tables if they don\'t exist...');
  
  try {
    // Use pg module to connect directly to the database
    const { default: pg } = await import('pg');
    const { Client } = pg;
    
    const client = new Client({
      connectionString: 'postgresql://postgres.lzccgnynduhsjkniwsam:UgoAWuYJffOgqXd2@aws-1-eu-west-1.pooler.supabase.com:5432/postgres',
      ssl: { rejectUnauthorized: false }
    });
    
    await client.connect();
    console.log('   ✓ Connected to database');
    
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID,
        email TEXT UNIQUE NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        address1 TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT NOT NULL,
        postal_code TEXT NOT NULL,
        country TEXT DEFAULT 'USA',
        date_of_birth DATE NOT NULL,
        ssn TEXT,
        dwolla_customer_url TEXT,
        dwolla_customer_id TEXT,
        beneficiary_name TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('   ✓ Users table ready');
    
    // Create banks table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.banks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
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
    `);
    console.log('   ✓ Banks table ready');
    
    // Create transactions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        amount DECIMAL(15, 2) NOT NULL,
        type TEXT CHECK (type IN ('credit', 'debit', 'transfer')),
        category TEXT DEFAULT 'Transfer',
        channel TEXT DEFAULT 'online',
        pending BOOLEAN DEFAULT FALSE,
        sender_bank_id UUID,
        receiver_bank_id UUID,
        sender_id UUID,
        receiver_id UUID,
        email TEXT,
        date TIMESTAMPTZ DEFAULT NOW(),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('   ✓ Transactions table ready');
    
    // Create indexes
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_user_id ON public.users(user_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_banks_user_id ON public.banks(user_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(date DESC);`);
    console.log('   ✓ Indexes created');
    
    await client.end();
    return true;
  } catch (error) {
    console.log('   ⚠ Could not connect directly to database:', error.message);
    console.log('   → Tables might already exist or will be created via Supabase dashboard');
    return false;
  }
}

async function clearExistingData() {
  console.log('🧹 Clearing existing data...');
  
  try {
    // Use direct database connection
    const { default: pg } = await import('pg');
    const { Client } = pg;
    
    const client = new Client({
      connectionString: 'postgresql://postgres.lzccgnynduhsjkniwsam:UgoAWuYJffOgqXd2@aws-1-eu-west-1.pooler.supabase.com:5432/postgres',
      ssl: { rejectUnauthorized: false }
    });
    
    await client.connect();
    
    await client.query('DELETE FROM transactions WHERE id IS NOT NULL');
    console.log('   ✓ Cleared transactions');
    
    await client.query('DELETE FROM banks WHERE id IS NOT NULL');
    console.log('   ✓ Cleared banks');
    
    await client.query('DELETE FROM users WHERE id IS NOT NULL');
    console.log('   ✓ Cleared users');
    
    await client.end();
  } catch (e) {
    console.log('   ⚠ Could not clear data:', e.message);
  }
}

async function createAuthUser() {
  console.log('👤 Creating auth user...');
  
  // First check if user already exists
  try {
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email?.toLowerCase() === USER_EMAIL.toLowerCase());
    
    if (existingUser) {
      console.log('   User already exists with ID:', existingUser.id);
      
      // Try to delete and recreate, or just return existing ID
      try {
        await supabase.auth.admin.deleteUser(existingUser.id);
        console.log('   Deleted existing user');
      } catch (deleteError) {
        console.log('   Could not delete existing user, using existing ID');
        return existingUser.id;
      }
    }
  } catch (e) {
    console.log('   Could not check for existing users:', e.message);
  }
  
  // Create new auth user using admin API
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: USER_EMAIL,
    password: USER_PASSWORD,
    email_confirm: true,
    user_metadata: {
      first_name: 'Lily',
      last_name: 'Johnson',
    },
  });
  
  if (authError) {
    // If user already exists error, try to get the user ID
    if (authError.message.includes('already been registered')) {
      console.log('   User exists, attempting to retrieve ID...');
      const { data: users } = await supabase.auth.admin.listUsers();
      const user = users?.users?.find(u => u.email?.toLowerCase() === USER_EMAIL.toLowerCase());
      if (user) {
        console.log('✅ Using existing auth user:', user.id);
        return user.id;
      }
    }
    console.error('❌ Error creating auth user:', authError.message);
    throw authError;
  }
  
  console.log('✅ Auth user created:', authData.user.id);
  return authData.user.id;
}

async function seedUserProfile(authUserId) {
  console.log('📝 Seeding user profile...');
  
  try {
    // Use direct database connection to insert user profile
    const { default: pg } = await import('pg');
    const { Client } = pg;
    
    const client = new Client({
      connectionString: 'postgresql://postgres.lzccgnynduhsjkniwsam:UgoAWuYJffOgqXd2@aws-1-eu-west-1.pooler.supabase.com:5432/postgres',
      ssl: { rejectUnauthorized: false }
    });
    
    await client.connect();
    
    await client.query(`
      INSERT INTO users (id, user_id, email, first_name, last_name, address1, city, state, postal_code, country, date_of_birth, ssn, beneficiary_name, dwolla_customer_url, dwolla_customer_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      ON CONFLICT (email) DO UPDATE SET
        user_id = EXCLUDED.user_id,
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        address1 = EXCLUDED.address1,
        beneficiary_name = EXCLUDED.beneficiary_name
    `, [
      USER_PROFILE_ID,
      authUserId,
      USER_EMAIL,
      'Lily',
      'Johnson',
      '401 East Las Olas Boulevard',
      'Fort Lauderdale',
      'FL',
      '33301',
      'USA',
      '1985-03-22',
      'XXX-XX-5678',
      'Steven J. Dorset',
      'https://api-sandbox.dwolla.com/customers/lily-johnson',
      'lily-johnson-dwolla-id'
    ]);
    
    await client.end();
    
    console.log('✅ User profile created');
    return { id: USER_PROFILE_ID };
  } catch (error) {
    console.error('❌ Error creating user profile:', error.message);
    throw error;
  }
}

async function seedBankAccount() {
  console.log('🏦 Seeding bank account...');
  
  try {
    const { default: pg } = await import('pg');
    const { Client } = pg;
    
    const client = new Client({
      connectionString: 'postgresql://postgres.lzccgnynduhsjkniwsam:UgoAWuYJffOgqXd2@aws-1-eu-west-1.pooler.supabase.com:5432/postgres',
      ssl: { rejectUnauthorized: false }
    });
    
    await client.connect();
    
    await client.query(`
      INSERT INTO banks (id, user_id, account_id, bank_id, access_token, funding_source_url, shareable_id, institution_name, account_name, account_type, account_subtype, mask, available_balance, current_balance)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      ON CONFLICT (account_id) DO UPDATE SET
        available_balance = EXCLUDED.available_balance,
        current_balance = EXCLUDED.current_balance
    `, [
      BANK_ID,
      USER_PROFILE_ID,
      'cdsb-premium-5678',
      'capital-district-savings-001',
      'cdsb-access-token-encrypted',
      'https://api-sandbox.dwolla.com/funding-sources/cdsb',
      'Y2FwaXRhbC1kaXN0cmljdC01Njc4',
      'Capital District Savings Bank',
      'Premium Savings Account',
      'depository',
      'savings',
      '5678',
      5502000.00,
      5502000.00
    ]);
    
    await client.end();
    
    console.log('✅ Bank account created with $5,502,000 balance');
    return { id: BANK_ID };
  } catch (error) {
    console.error('❌ Error creating bank account:', error.message);
    throw error;
  }
}

async function seedTransactions() {
  console.log('💰 Seeding transactions...');
  
  try {
    const { default: pg } = await import('pg');
    const { Client } = pg;
    
    const client = new Client({
      connectionString: 'postgresql://postgres.lzccgnynduhsjkniwsam:UgoAWuYJffOgqXd2@aws-1-eu-west-1.pooler.supabase.com:5432/postgres',
      ssl: { rejectUnauthorized: false }
    });
    
    await client.connect();
    
    // Initial deposit
    await client.query(`
      INSERT INTO transactions (name, amount, type, category, channel, pending, receiver_bank_id, receiver_id, date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [
      'Account Opening Deposit - Initial Funds',
      2000.00,
      'credit',
      'Income',
      'in_store',
      false,
      BANK_ID,
      USER_PROFILE_ID,
      '2026-01-10T10:30:00-05:00'
    ]);
    
    // Inheritance deposit
    await client.query(`
      INSERT INTO transactions (name, amount, type, category, channel, pending, receiver_bank_id, receiver_id, date)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [
      'Estate of Margaret L. Dorset - Inheritance Distribution via First National Trust',
      5500000.00,
      'credit',
      'Transfer',
      'wire',
      false,
      BANK_ID,
      USER_PROFILE_ID,
      '2026-01-15T14:22:00-05:00'
    ]);
    
    await client.end();
    
    console.log('✅ Created 2 transactions');
  } catch (error) {
    console.error('❌ Error creating transactions:', error.message);
    throw error;
  }
}

async function verifyData() {
  console.log('\n🔍 Verifying seeded data...');
  
  try {
    const { default: pg } = await import('pg');
    const { Client } = pg;
    
    const client = new Client({
      connectionString: 'postgresql://postgres.lzccgnynduhsjkniwsam:UgoAWuYJffOgqXd2@aws-1-eu-west-1.pooler.supabase.com:5432/postgres',
      ssl: { rejectUnauthorized: false }
    });
    
    await client.connect();
    
    // Check user
    const { rows: users } = await client.query('SELECT * FROM users LIMIT 1');
    if (users.length > 0) {
      const user = users[0];
      console.log(`   User: ${user.first_name} ${user.last_name} (${user.email})`);
      console.log(`   Address: ${user.address1}, ${user.city}, ${user.state} ${user.postal_code}, ${user.country}`);
      console.log(`   Beneficiary: ${user.beneficiary_name || 'Not set'}`);
    }
    
    // Check bank
    const { rows: banks } = await client.query('SELECT * FROM banks LIMIT 1');
    if (banks.length > 0) {
      const bank = banks[0];
      console.log(`   Bank: ${bank.institution_name} - ${bank.account_name}`);
      console.log(`   Balance: $${parseFloat(bank.available_balance).toLocaleString()}`);
    }
    
    // Check transactions
    const { rows: txns } = await client.query('SELECT * FROM transactions');
    console.log(`   Transactions: ${txns.length} total`);
    
    if (txns.length > 0) {
      const credits = txns.filter(t => t.type === 'credit').reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const debits = txns.filter(t => t.type === 'debit').reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
      console.log(`   Credits: $${credits.toLocaleString()}`);
      console.log(`   Debits: $${debits.toLocaleString()}`);
    }
    
    await client.end();
  } catch (error) {
    console.log('   ⚠ Could not verify data:', error.message);
  }
}

async function main() {
  console.log('🚀 Starting Capital District Savings Bank database setup...\n');
  
  try {
    await createTablesDirectly();
    await clearExistingData();
    const authUserId = await createAuthUser();
    await seedUserProfile(authUserId);
    await seedBankAccount();
    await seedTransactions();
    await verifyData();
    
    console.log('\n✨ Database setup complete!');
    console.log('\n📋 Login Credentials:');
    console.log(`   Email: ${USER_EMAIL}`);
    console.log(`   Password: ${USER_PASSWORD}`);
    console.log(`   Balance: $5,502,000.00 USD`);
    console.log(`   Client: Lily Johnson`);
    console.log(`   Beneficiary: Steven J. Dorset`);
    
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    process.exit(1);
  }
}

main();

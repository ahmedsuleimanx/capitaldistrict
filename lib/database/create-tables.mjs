/**
 * Create Tables via Supabase SQL API
 * 
 * Uses the Supabase REST API to execute SQL directly
 */

const SUPABASE_URL = 'https://lzccgnynduhsjkniwsam.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx6Y2NnbnluZHVoc2prbml3c2FtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5NDM1MzAsImV4cCI6MjA4NDUxOTUzMH0.fRjPekK-4Wd21h5PfuhaWXaliFalQpWl3zktTBzQFtg';

const createTablesSQL = `
-- Create Users Table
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

-- Create Banks Table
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

-- Create Transactions Table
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_user_id ON public.users(user_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_banks_user_id ON public.banks(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(date DESC);
`;

async function createTables() {
  console.log('🔧 Creating database tables via Supabase REST API...\n');
  
  try {
    // Use the Supabase REST API with the pg_sql endpoint
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
        'apikey': SUPABASE_SERVICE_KEY,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ query: createTablesSQL })
    });
    
    if (!response.ok) {
      const error = await response.text();
      console.log('REST API approach failed, trying direct SQL execution...\n');
    }
    
    // Try using pg module to connect directly
    console.log('Attempting direct PostgreSQL connection...\n');
    
    const { default: pg } = await import('pg');
    const { Client } = pg;
    
    const client = new Client({
      connectionString: 'postgresql://postgres.flpmkfxcjycoxdpnyzaj:GL-r-KY.BzNZd%234@aws-1-eu-west-1.pooler.supabase.com:5432/postgres',
      ssl: { rejectUnauthorized: false }
    });
    
    await client.connect();
    console.log('✅ Connected to database!\n');
    
    // Execute table creation
    console.log('Creating users table...');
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
    console.log('✅ Users table created');
    
    console.log('Creating banks table...');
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
    console.log('✅ Banks table created');
    
    console.log('Creating transactions table...');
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
    console.log('✅ Transactions table created');
    
    // Create indexes
    console.log('Creating indexes...');
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_user_id ON public.users(user_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_banks_user_id ON public.banks(user_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(date DESC);`);
    console.log('✅ Indexes created');
    
    await client.end();
    
    console.log('\n✨ All tables created successfully!');
    console.log('\nNow run: node lib/database/setup.mjs');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n📋 Manual setup required. Please run this SQL in Supabase SQL Editor:');
    console.log('   URL: https://supabase.com/dashboard/project/flpmkfxcjycoxdpnyzaj/sql/new\n');
    console.log(createTablesSQL);
  }
}

createTables();

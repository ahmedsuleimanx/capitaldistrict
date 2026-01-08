/**
 * Database Setup and Seed Script
 * 
 * This script:
 * 1. Creates the database schema
 * 2. Creates an auth user in Supabase
 * 3. Seeds the user profile, bank account, and transactions
 * 
 * Run: node lib/database/setup.mjs
 */

import { createClient } from '@supabase/supabase-js';

// Supabase credentials - using the actual keys from .env
const SUPABASE_URL = 'https://flpmkfxcjycoxdpnyzaj.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZscG1rZnhjanljb3hkcG55emFqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Nzg4ODA3NCwiZXhwIjoyMDgzNDY0MDc0fQ.oQIVksiLXbRkWd6D28L9dkhNGOlLncdULfbLlpGMPCc';

// User details to create
const USER_EMAIL = 'byranyisha@gmail.com';
const USER_PASSWORD = 'Yishabyran@&9001';

// Create admin client
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

// Fixed UUIDs for consistent references
const USER_PROFILE_ID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
const BANK_ID = 'b1c2d3e4-f5a6-7890-bcde-f12345678901';

async function clearExistingData() {
  console.log('🧹 Clearing existing data...');
  
  try {
    await supabase.from('transactions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('   ✓ Cleared transactions');
  } catch (e) {
    console.log('   - Transactions table may not exist');
  }
  
  try {
    await supabase.from('banks').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('   ✓ Cleared banks');
  } catch (e) {
    console.log('   - Banks table may not exist');
  }
  
  try {
    await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('   ✓ Cleared users');
  } catch (e) {
    console.log('   - Users table may not exist');
  }
}

async function createAuthUser() {
  console.log('👤 Creating auth user...');
  
  // First, try to delete existing user with this email
  try {
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email === USER_EMAIL);
    
    if (existingUser) {
      console.log('   Deleting existing user...');
      await supabase.auth.admin.deleteUser(existingUser.id);
    }
  } catch (e) {
    console.log('   Could not check for existing users');
  }
  
  // Create new auth user
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: USER_EMAIL,
    password: USER_PASSWORD,
    email_confirm: true,
    user_metadata: {
      first_name: 'Byran',
      last_name: 'Yisha',
    },
  });
  
  if (authError) {
    console.error('❌ Error creating auth user:', authError.message);
    throw authError;
  }
  
  console.log('✅ Auth user created:', authData.user.id);
  return authData.user.id;
}

async function seedUserProfile(authUserId) {
  console.log('📝 Seeding user profile...');
  
  const { data, error } = await supabase.from('users').insert({
    id: USER_PROFILE_ID,
    user_id: authUserId,
    email: USER_EMAIL,
    first_name: 'Byran',
    last_name: 'Yisha',
    address1: '42 Collins Street, Suite 1200',
    city: 'Melbourne',
    state: 'VIC',
    postal_code: '3000',
    country: 'Australia',
    date_of_birth: '1988-05-15',
    ssn: 'XXX-XX-4892',
    dwolla_customer_url: 'https://api-sandbox.dwolla.com/customers/byran-yisha',
    dwolla_customer_id: 'byran-yisha-dwolla-id',
  }).select();
  
  if (error) {
    console.error('❌ Error creating user profile:', error.message);
    throw error;
  }
  
  console.log('✅ User profile created');
  return data[0];
}

async function seedBankAccount() {
  console.log('🏦 Seeding bank account...');
  
  const { data, error } = await supabase.from('banks').insert({
    id: BANK_ID,
    user_id: USER_PROFILE_ID,
    account_id: 'horizon-aus-premium-4892',
    bank_id: 'horizon-bank-aus-001',
    access_token: 'horizon-access-token-encrypted',
    funding_source_url: 'https://api-sandbox.dwolla.com/funding-sources/horizon-aus',
    shareable_id: 'aG9yaXpvbi1hdXMtcHJlbWl1bS00ODky',
    institution_name: 'Horizon Bank Australia',
    account_name: 'Premium Business Checking',
    account_type: 'depository',
    account_subtype: 'checking',
    mask: '4892',
    available_balance: 630000.00,
    current_balance: 630000.00,
  }).select();
  
  if (error) {
    console.error('❌ Error creating bank account:', error.message);
    throw error;
  }
  
  console.log('✅ Bank account created with $630,000 balance');
  return data[0];
}

async function seedTransactions() {
  console.log('💰 Seeding transactions...');
  
  const transactions = [
    // January 2026 (Current)
    { name: 'Monthly Salary - Tech Solutions Pty Ltd', amount: 32500.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2026-01-01T09:00:00+11:00' },
    { name: 'Investment Property Income - 88 Harbour St', amount: 4500.00, type: 'credit', category: 'Income', channel: 'transfer', pending: false, date: '2026-01-05T14:30:00+11:00' },
    { name: 'New Year Bonus - Company Wide', amount: 15000.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2026-01-02T09:00:00+11:00' },
    { name: 'Uber Eats - Food Delivery', amount: -65.80, type: 'debit', category: 'Food and Drink', channel: 'online', pending: true, date: '2026-01-07T19:30:00+11:00' },
    { name: 'Petrol - BP Collins Street', amount: -125.40, type: 'debit', category: 'Transportation', channel: 'in_store', pending: false, date: '2026-01-06T08:15:00+11:00' },
    { name: 'Netflix Subscription', amount: -22.99, type: 'debit', category: 'Recreation', channel: 'online', pending: false, date: '2026-01-05T00:00:00+11:00' },
    { name: 'Spotify Premium', amount: -12.99, type: 'debit', category: 'Recreation', channel: 'online', pending: false, date: '2026-01-05T00:00:00+11:00' },
    { name: 'International Wire - UK Investment Return', amount: 35000.00, type: 'credit', category: 'Transfer', channel: 'wire', pending: false, date: '2026-01-08T10:00:00+11:00' },
    
    // December 2025
    { name: 'Monthly Salary - Tech Solutions Pty Ltd', amount: 32500.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2025-12-01T09:00:00+11:00' },
    { name: 'Investment Property Income - 88 Harbour St', amount: 4500.00, type: 'credit', category: 'Income', channel: 'transfer', pending: false, date: '2025-12-05T14:30:00+11:00' },
    { name: 'Quarterly Dividend - BHP Holdings', amount: 8750.00, type: 'credit', category: 'Investment', channel: 'transfer', pending: false, date: '2025-12-10T10:15:00+11:00' },
    { name: 'Woolworths Supermarket', amount: -285.50, type: 'debit', category: 'Food and Drink', channel: 'in_store', pending: false, date: '2025-12-12T16:45:00+11:00' },
    { name: 'AGL Energy - Electricity Bill', amount: -342.80, type: 'debit', category: 'Utilities', channel: 'online', pending: false, date: '2025-12-15T11:00:00+11:00' },
    { name: 'Consulting Services - Fintech Advisors', amount: 15000.00, type: 'credit', category: 'Business', channel: 'wire', pending: false, date: '2025-12-18T09:30:00+11:00' },
    { name: 'Premium Private Health Insurance', amount: -580.00, type: 'debit', category: 'Healthcare', channel: 'direct_debit', pending: false, date: '2025-12-20T08:00:00+11:00' },
    { name: 'David Jones - Christmas Shopping', amount: -1250.00, type: 'debit', category: 'Shopping', channel: 'in_store', pending: false, date: '2025-12-22T15:20:00+11:00' },
    { name: 'Crown Melbourne - Business Dinner', amount: -485.00, type: 'debit', category: 'Food and Drink', channel: 'in_store', pending: false, date: '2025-12-23T20:30:00+11:00' },
    { name: 'International Wire - Singapore Investment', amount: 25000.00, type: 'credit', category: 'Transfer', channel: 'wire', pending: false, date: '2025-12-28T14:00:00+11:00' },
    
    // November 2025
    { name: 'Monthly Salary - Tech Solutions Pty Ltd', amount: 32500.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2025-11-01T09:00:00+11:00' },
    { name: 'Stock Sale - Commonwealth Bank Shares', amount: 45000.00, type: 'credit', category: 'Investment', channel: 'transfer', pending: false, date: '2025-11-05T11:30:00+11:00' },
    { name: 'Mortgage Payment - 42 Collins St Unit', amount: -3850.00, type: 'debit', category: 'Housing', channel: 'direct_debit', pending: false, date: '2025-11-07T06:00:00+11:00' },
    { name: 'Investment Property Income - 88 Harbour St', amount: 4500.00, type: 'credit', category: 'Income', channel: 'transfer', pending: false, date: '2025-11-05T14:30:00+11:00' },
    { name: 'Telstra - Mobile & Internet', amount: -189.00, type: 'debit', category: 'Utilities', channel: 'direct_debit', pending: false, date: '2025-11-10T09:00:00+11:00' },
    { name: 'RACV - Car Insurance Annual', amount: -1420.00, type: 'debit', category: 'Insurance', channel: 'online', pending: false, date: '2025-11-12T10:15:00+11:00' },
    { name: 'Qantas - Business Class Sydney Return', amount: -2850.00, type: 'debit', category: 'Travel', channel: 'online', pending: false, date: '2025-11-15T18:00:00+11:00' },
    { name: 'The Langham Melbourne - Hotel Stay', amount: -890.00, type: 'debit', category: 'Travel', channel: 'in_store', pending: false, date: '2025-11-18T12:00:00+11:00' },
    { name: 'Coles Supermarket', amount: -156.80, type: 'debit', category: 'Food and Drink', channel: 'in_store', pending: false, date: '2025-11-20T17:30:00+11:00' },
    { name: 'Bonus Payment - Q3 Performance', amount: 18000.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2025-11-25T09:00:00+11:00' },
    
    // October 2025
    { name: 'Monthly Salary - Tech Solutions Pty Ltd', amount: 32500.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2025-10-01T09:00:00+11:00' },
    { name: 'Investment Property Income - 88 Harbour St', amount: 4500.00, type: 'credit', category: 'Income', channel: 'transfer', pending: false, date: '2025-10-05T14:30:00+11:00' },
    { name: 'Origin Energy - Gas Bill', amount: -128.50, type: 'debit', category: 'Utilities', channel: 'online', pending: false, date: '2025-10-08T11:00:00+11:00' },
    { name: 'Mercedes-Benz Melbourne - Service', amount: -1850.00, type: 'debit', category: 'Transportation', channel: 'in_store', pending: false, date: '2025-10-10T16:00:00+11:00' },
    { name: 'Quarterly Dividend - Westpac Holdings', amount: 6200.00, type: 'credit', category: 'Investment', channel: 'transfer', pending: false, date: '2025-10-12T10:15:00+11:00' },
    { name: 'Council Rates - Melbourne City', amount: -1680.00, type: 'debit', category: 'Housing', channel: 'bpay', pending: false, date: '2025-10-15T09:00:00+11:00' },
    { name: 'VUE de monde - Fine Dining', amount: -620.00, type: 'debit', category: 'Food and Drink', channel: 'in_store', pending: false, date: '2025-10-18T21:00:00+11:00' },
    { name: 'Transfer from Savings', amount: 50000.00, type: 'credit', category: 'Transfer', channel: 'internal', pending: false, date: '2025-10-20T14:00:00+11:00' },
    { name: 'Apple Store - MacBook Pro M3', amount: -4299.00, type: 'debit', category: 'Shopping', channel: 'in_store', pending: false, date: '2025-10-22T15:45:00+11:00' },
    { name: 'Gym Membership - Fitness First Annual', amount: -1560.00, type: 'debit', category: 'Recreation', channel: 'direct_debit', pending: false, date: '2025-10-25T08:00:00+11:00' },
    
    // September 2025
    { name: 'Monthly Salary - Tech Solutions Pty Ltd', amount: 32500.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2025-09-01T09:00:00+11:00' },
    { name: 'Consulting Project - Global Finance Corp', amount: 22000.00, type: 'credit', category: 'Business', channel: 'wire', pending: false, date: '2025-09-03T11:30:00+11:00' },
    { name: 'Investment Property Income - 88 Harbour St', amount: 4500.00, type: 'credit', category: 'Income', channel: 'transfer', pending: false, date: '2025-09-05T14:30:00+11:00' },
    { name: 'Mortgage Payment - 42 Collins St Unit', amount: -3850.00, type: 'debit', category: 'Housing', channel: 'direct_debit', pending: false, date: '2025-09-07T06:00:00+11:00' },
    { name: 'Bunnings Warehouse - Home Improvement', amount: -856.40, type: 'debit', category: 'Shopping', channel: 'in_store', pending: false, date: '2025-09-10T11:00:00+11:00' },
    { name: 'Premium Private Health Insurance', amount: -580.00, type: 'debit', category: 'Healthcare', channel: 'direct_debit', pending: false, date: '2025-09-12T08:00:00+11:00' },
    { name: 'Aria Restaurant - Client Dinner', amount: -890.00, type: 'debit', category: 'Food and Drink', channel: 'in_store', pending: false, date: '2025-09-15T20:00:00+11:00' },
    { name: 'Stock Purchase - Rio Tinto', amount: -15000.00, type: 'debit', category: 'Investment', channel: 'transfer', pending: false, date: '2025-09-18T10:30:00+11:00' },
    { name: 'Myer Melbourne - Clothing', amount: -1120.00, type: 'debit', category: 'Shopping', channel: 'in_store', pending: false, date: '2025-09-22T14:15:00+11:00' },
    { name: 'Dividend Reinvestment - Vanguard ETF', amount: 3500.00, type: 'credit', category: 'Investment', channel: 'transfer', pending: false, date: '2025-09-28T09:00:00+11:00' },
    
    // August 2025
    { name: 'Monthly Salary - Tech Solutions Pty Ltd', amount: 32500.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2025-08-01T09:00:00+11:00' },
    { name: 'Investment Property Income - 88 Harbour St', amount: 4500.00, type: 'credit', category: 'Income', channel: 'transfer', pending: false, date: '2025-08-05T14:30:00+11:00' },
    { name: 'AGL Energy - Electricity Bill', amount: -378.90, type: 'debit', category: 'Utilities', channel: 'online', pending: false, date: '2025-08-08T11:00:00+11:00' },
    { name: 'Telstra - Mobile & Internet', amount: -189.00, type: 'debit', category: 'Utilities', channel: 'direct_debit', pending: false, date: '2025-08-10T09:00:00+11:00' },
    { name: 'Property Tax - 88 Harbour St', amount: -2400.00, type: 'debit', category: 'Housing', channel: 'bpay', pending: false, date: '2025-08-12T10:00:00+11:00' },
    { name: 'Qantas Points Conversion', amount: 5000.00, type: 'credit', category: 'Travel', channel: 'transfer', pending: false, date: '2025-08-15T14:00:00+11:00' },
    { name: 'Woolworths Supermarket', amount: -312.60, type: 'debit', category: 'Food and Drink', channel: 'in_store', pending: false, date: '2025-08-18T17:30:00+11:00' },
    { name: 'International Conference - Registration', amount: -2500.00, type: 'debit', category: 'Business', channel: 'online', pending: false, date: '2025-08-20T09:00:00+11:00' },
    { name: 'Bonus - Mid Year Review', amount: 12000.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2025-08-25T09:00:00+11:00' },
    { name: "Dan Murphy's - Wine Purchase", amount: -485.00, type: 'debit', category: 'Shopping', channel: 'in_store', pending: false, date: '2025-08-28T16:00:00+11:00' },
    
    // July 2025
    { name: 'Monthly Salary - Tech Solutions Pty Ltd', amount: 32500.00, type: 'credit', category: 'Income', channel: 'direct_deposit', pending: false, date: '2025-07-01T09:00:00+11:00' },
    { name: 'Investment Property Income - 88 Harbour St', amount: 4500.00, type: 'credit', category: 'Income', channel: 'transfer', pending: false, date: '2025-07-05T14:30:00+11:00' },
    { name: 'Tax Refund - ATO', amount: 28500.00, type: 'credit', category: 'Income', channel: 'transfer', pending: false, date: '2025-07-08T10:00:00+11:00' },
    { name: 'Mortgage Payment - 42 Collins St Unit', amount: -3850.00, type: 'debit', category: 'Housing', channel: 'direct_debit', pending: false, date: '2025-07-07T06:00:00+11:00' },
    { name: 'Quarterly Dividend - ANZ Holdings', amount: 5800.00, type: 'credit', category: 'Investment', channel: 'transfer', pending: false, date: '2025-07-10T10:15:00+11:00' },
    { name: 'Premium Private Health Insurance', amount: -580.00, type: 'debit', category: 'Healthcare', channel: 'direct_debit', pending: false, date: '2025-07-12T08:00:00+11:00' },
    { name: 'Flower Drum Melbourne - Dinner', amount: -420.00, type: 'debit', category: 'Food and Drink', channel: 'in_store', pending: false, date: '2025-07-15T20:30:00+11:00' },
    { name: 'JB Hi-Fi - Electronics', amount: -1850.00, type: 'debit', category: 'Shopping', channel: 'in_store', pending: false, date: '2025-07-18T14:00:00+11:00' },
    { name: 'Consulting Services - StartupXYZ', amount: 8500.00, type: 'credit', category: 'Business', channel: 'wire', pending: false, date: '2025-07-22T11:00:00+11:00' },
    { name: 'Building Strata Fees - Quarterly', amount: -1200.00, type: 'debit', category: 'Housing', channel: 'direct_debit', pending: false, date: '2025-07-25T09:00:00+11:00' },
  ];
  
  // Add bank reference to all transactions
  const transactionsWithRefs = transactions.map(t => ({
    ...t,
    receiver_bank_id: BANK_ID,
    receiver_id: USER_PROFILE_ID,
  }));
  
  const { data, error } = await supabase.from('transactions').insert(transactionsWithRefs);
  
  if (error) {
    console.error('❌ Error creating transactions:', error.message);
    throw error;
  }
  
  console.log(`✅ Created ${transactions.length} transactions`);
}

async function verifyData() {
  console.log('\n🔍 Verifying seeded data...');
  
  // Check user
  const { data: user } = await supabase.from('users').select('*').single();
  if (user) {
    console.log(`   User: ${user.first_name} ${user.last_name} (${user.email})`);
    console.log(`   Address: ${user.address1}, ${user.city}, ${user.state} ${user.postal_code}, ${user.country}`);
  }
  
  // Check bank
  const { data: bank } = await supabase.from('banks').select('*').single();
  if (bank) {
    console.log(`   Bank: ${bank.institution_name} - ${bank.account_name}`);
    console.log(`   Balance: $${parseFloat(bank.available_balance).toLocaleString()}`);
  }
  
  // Check transactions
  const { data: txns, count } = await supabase.from('transactions').select('*', { count: 'exact' });
  console.log(`   Transactions: ${txns?.length || 0} total`);
  
  if (txns && txns.length > 0) {
    // Calculate totals
    const credits = txns.filter(t => t.type === 'credit').reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const debits = txns.filter(t => t.type === 'debit').reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
    console.log(`   Credits: $${credits.toLocaleString()}`);
    console.log(`   Debits: $${debits.toLocaleString()}`);
  }
}

async function main() {
  console.log('🚀 Starting database setup and seeding...\n');
  
  try {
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
    console.log(`   Balance: $630,000 USD`);
    
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    process.exit(1);
  }
}

main();

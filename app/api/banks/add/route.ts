import { createAdminClient } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, bankName, accountNumber, routingNumber, accountType } = body;

    if (!userId || !bankName || !accountNumber || !routingNumber) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const supabase = await createAdminClient();

    // Generate a unique account ID and fund source ID
    const accountId = `acc_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const fundingSourceUrl = `https://api.bank.com/funding/${accountId}`;

    // Create the bank account in the database
    const { data: bank, error: bankError } = await supabase
      .from('banks')
      .insert({
        user_id: userId,
        bank_id: `bank_${Date.now()}`,
        account_id: accountId,
        access_token: `access_${Math.random().toString(36).substring(7)}`,
        funding_source_url: fundingSourceUrl,
        shareable_id: `share_${Math.random().toString(36).substring(7)}`,
        institution_name: bankName,
        account_name: `${accountType.charAt(0).toUpperCase() + accountType.slice(1)} Account`,
        account_type: accountType,
        account_subtype: accountType,
        currency: 'USD',
        current_balance: 0, // New accounts start with 0 balance
        mask: accountNumber, // Last 4 digits
      })
      .select()
      .single();

    if (bankError) {
      console.error('Error creating bank:', bankError);
      return NextResponse.json(
        { error: 'Failed to create bank account. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      bank: {
        id: bank.id,
        name: bank.institution_name,
        accountName: bank.account_name,
      }
    });

  } catch (error: any) {
    console.error('Add bank error:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

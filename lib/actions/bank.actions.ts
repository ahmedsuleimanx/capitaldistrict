"use server";

import {
  ACHClass,
  CountryCode,
  TransferAuthorizationCreateRequest,
  TransferCreateRequest,
  TransferNetwork,
  TransferType,
} from "plaid";

import { plaidClient } from "../plaid";
import { parseStringify } from "../utils";
import { createAdminClient } from "../supabase";

import { getTransactionsByBankId } from "./transaction.actions";
import { getBanks, getBank } from "./user.actions";

// Get multiple bank accounts
export const getAccounts = async ({ userId }: getAccountsProps) => {
  try {
    const supabase = await createAdminClient();
    
    // First get the user profile
    const { data: userProfile } = await supabase
      .from('users')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!userProfile) {
      console.log('User profile not found');
      return { data: [], totalBanks: 0, totalCurrentBalance: 0 };
    }

    // Get banks directly from database
    const { data: banks, error } = await supabase
      .from('banks')
      .select('*')
      .eq('user_id', userProfile.id);

    if (error || !banks || banks.length === 0) {
      console.log('No banks found');
      return { data: [], totalBanks: 0, totalCurrentBalance: 0 };
    }

    // Transform banks to account format (using local data instead of Plaid for simplicity)
    const accounts = banks.map((bank) => ({
      id: bank.account_id,
      availableBalance: parseFloat(bank.available_balance) || 0,
      currentBalance: parseFloat(bank.current_balance) || 0,
      institutionId: bank.bank_id,
      name: bank.account_name || 'Checking Account',
      officialName: bank.institution_name || 'Capital District Savings Bank',
      mask: bank.mask || '0000',
      type: bank.account_type || 'depository',
      subtype: bank.account_subtype || 'checking',
      appwriteItemId: bank.id,
      shareableId: bank.shareable_id,
    }));

    const totalBanks = accounts.length;
    const totalCurrentBalance = accounts.reduce((total, account) => {
      return total + account.currentBalance;
    }, 0);

    return parseStringify({ data: accounts, totalBanks, totalCurrentBalance });
  } catch (error) {
    console.error("An error occurred while getting the accounts:", error);
    return { data: [], totalBanks: 0, totalCurrentBalance: 0 };
  }
};

// Get one bank account
export const getAccount = async ({ appwriteItemId }: getAccountProps) => {
  try {
    const supabase = await createAdminClient();
    
    // Get bank from database
    const { data: bank, error } = await supabase
      .from('banks')
      .select('*')
      .eq('id', appwriteItemId)
      .single();

    if (error || !bank) {
      console.log('Bank not found:', error);
      return null;
    }

    // Get transfer transactions from database
    const transferTransactionsData = await getTransactionsByBankId({
      bankId: bank.id,
    });

    const transferTransactions = transferTransactionsData?.documents?.map(
      (transferData: any) => ({
        id: transferData.id,
        name: transferData.name,
        amount: parseFloat(transferData.amount),
        date: transferData.date || transferData.created_at,
        paymentChannel: transferData.channel,
        category: transferData.category,
        type: transferData.type,
      })
    ) || [];

    // Create account object from bank data
    const account = {
      id: bank.account_id,
      availableBalance: parseFloat(bank.available_balance) || 0,
      currentBalance: parseFloat(bank.current_balance) || 0,
      institutionId: bank.bank_id,
      name: bank.account_name || 'Checking Account',
      officialName: bank.institution_name || 'Horizon Bank',
      mask: bank.mask || '0000',
      type: bank.account_type || 'depository',
      subtype: bank.account_subtype || 'checking',
      appwriteItemId: bank.id,
    };

    // Sort transactions by date (most recent first)
    const allTransactions = [...transferTransactions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return parseStringify({
      data: account,
      transactions: allTransactions,
    });
  } catch (error) {
    console.error("An error occurred while getting the account:", error);
    return null;
  }
};

// Get bank info
export const getInstitution = async ({
  institutionId,
}: getInstitutionProps) => {
  try {
    // For demo purposes, return a mock institution
    // In production, you would use Plaid's institutionsGetById
    return parseStringify({
      institution_id: institutionId,
      name: 'Capital District Savings Bank',
      logo: null,
      primary_color: '#1e3a5f',
    });
  } catch (error) {
    console.error("An error occurred while getting the institution:", error);
    return null;
  }
};

// Get transactions from database
export const getTransactions = async ({
  accessToken,
}: getTransactionsProps) => {
  try {
    // For demo mode, transactions are stored locally in the database
    // The accessToken would be used for Plaid in production
    return [];
  } catch (error) {
    console.error("An error occurred while getting the transactions:", error);
    return [];
  }
};
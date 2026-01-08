"use server";

import { createAdminClient } from "../supabase";
import { parseStringify } from "../utils";

export const createTransaction = async (transaction: CreateTransactionProps) => {
  try {
    const supabase = await createAdminClient();

    const { data: newTransaction, error } = await supabase
      .from('transactions')
      .insert({
        name: transaction.name,
        amount: parseFloat(transaction.amount),
        type: 'transfer',
        category: 'Transfer',
        channel: 'online',
        sender_bank_id: transaction.senderBankId,
        receiver_bank_id: transaction.receiverBankId,
        sender_id: transaction.senderId,
        receiver_id: transaction.receiverId,
        email: transaction.email,
      })
      .select()
      .single();

    if (error) {
      console.log('Error creating transaction:', error);
      throw error;
    }

    return parseStringify(newTransaction);
  } catch (error) {
    console.log(error);
    return null;
  }
}

export const getTransactionsByBankId = async ({ bankId }: getTransactionsByBankIdProps) => {
  try {
    const supabase = await createAdminClient();

    // Get transactions where this bank is either sender or receiver
    const { data: senderTransactions, error: senderError } = await supabase
      .from('transactions')
      .select('*')
      .eq('sender_bank_id', bankId)
      .order('date', { ascending: false });

    const { data: receiverTransactions, error: receiverError } = await supabase
      .from('transactions')
      .select('*')
      .eq('receiver_bank_id', bankId)
      .order('date', { ascending: false });

    if (senderError || receiverError) {
      console.log('Error fetching transactions:', senderError || receiverError);
      return { total: 0, documents: [] };
    }

    // Transform transactions to match expected format
    const formatTransaction = (t: any, isSender: boolean) => ({
      id: t.id,
      $id: t.id,
      name: t.name,
      amount: parseFloat(t.amount),
      type: isSender ? 'debit' : 'credit',
      category: t.category || 'Transfer',
      channel: t.channel || 'online',
      pending: t.pending || false,
      date: t.date,
      $createdAt: t.created_at,
      senderBankId: t.sender_bank_id,
      receiverBankId: t.receiver_bank_id,
      paymentChannel: t.channel || 'online',
    });

    const formattedSenderTxns = (senderTransactions || []).map(t => formatTransaction(t, true));
    const formattedReceiverTxns = (receiverTransactions || []).map(t => formatTransaction(t, false));

    const allDocuments = [...formattedSenderTxns, ...formattedReceiverTxns];

    // Sort by date descending
    allDocuments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const transactions = {
      total: allDocuments.length,
      documents: allDocuments,
    };

    return parseStringify(transactions);
  } catch (error) {
    console.log(error);
    return { total: 0, documents: [] };
  }
}

// Get all transactions for a user
export const getUserTransactions = async (userId: string) => {
  try {
    const supabase = await createAdminClient();

    // First get user profile
    const { data: userProfile } = await supabase
      .from('users')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!userProfile) {
      return [];
    }

    // Get all transactions where user is sender or receiver
    const { data: transactions, error } = await supabase
      .from('transactions')
      .select('*')
      .or(`sender_id.eq.${userProfile.id},receiver_id.eq.${userProfile.id}`)
      .order('date', { ascending: false });

    if (error) {
      console.log('Error fetching user transactions:', error);
      return [];
    }

    return parseStringify(transactions);
  } catch (error) {
    console.log(error);
    return [];
  }
}
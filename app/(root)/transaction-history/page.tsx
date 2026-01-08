import HeaderBox from '@/components/HeaderBox'
import { Pagination } from '@/components/Pagination';
import TransactionsTable from '@/components/TransactionsTable';
import { getAccount, getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { formatAmount } from '@/lib/utils';
import React from 'react'

const TransactionHistory = async ({ searchParams: { id, page }}: SearchParamProps) => {
  const currentPage = Number(page as string) || 1;
  const loggedIn = await getLoggedInUser();
  
  // Handle both Appwrite and Supabase user ID formats
  const userId = loggedIn?.$id || loggedIn?.user_id || loggedIn?.id;
  
  if (!userId) {
    return (
      <div className="transactions">
        <div className="transactions-header">
          <HeaderBox 
            title="Transaction History"
            subtext="Please log in to see your transactions."
          />
        </div>
      </div>
    );
  }

  const accounts = await getAccounts({ userId });

  if (!accounts || !accounts.data || accounts.data.length === 0) {
    return (
      <div className="transactions">
        <div className="transactions-header">
          <HeaderBox 
            title="Transaction History"
            subtext="No bank accounts found."
          />
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Transactions</h3>
          <p className="text-gray-500 max-w-md">
            Connect a bank account to view your transaction history.
          </p>
        </div>
      </div>
    );
  }
  
  const accountsData = accounts.data;
  const appwriteItemId = (id as string) || accountsData[0]?.appwriteItemId;

  const account = appwriteItemId ? await getAccount({ appwriteItemId }) : null;
  
  // Safely get transactions array
  const transactions = account?.transactions || [];
  
  const rowsPerPage = 10;
  const totalPages = Math.ceil(transactions.length / rowsPerPage);

  const indexOfLastTransaction = currentPage * rowsPerPage;
  const indexOfFirstTransaction = indexOfLastTransaction - rowsPerPage;

  const currentTransactions = transactions.slice(
    indexOfFirstTransaction, indexOfLastTransaction
  );
  
  // Get account data safely
  const accountData = account?.data || accountsData[0];
  
  return (
    <div className="transactions">
      <div className="transactions-header">
        <HeaderBox 
          title="Transaction History"
          subtext="See your bank details and transactions."
        />
      </div>

      <div className="space-y-6">
        <div className="transactions-account">
          <div className="flex flex-col gap-2">
            <h2 className="text-18 font-bold text-white">
              {accountData?.name || 'Account'}
            </h2>
            <p className="text-14 text-blue-25">
              {accountData?.officialName || accountData?.institution_name || 'Bank Account'}
            </p>
            <p className="text-14 font-semibold tracking-[1.1px] text-white">
              ●●●● ●●●● ●●●● {accountData?.mask || '****'}
            </p>
          </div>
          
          <div className='transactions-account-balance'>
            <p className="text-14">Current balance</p>
            <p className="text-24 text-center font-bold">
              {formatAmount(accountData?.currentBalance || accountData?.current_balance || 0)}
            </p>
          </div>
        </div>

        {/* Transaction Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <p className="text-sm text-green-600">Total Income</p>
            <p className="text-xl font-bold text-green-700">
              {formatAmount(transactions.filter((t: Transaction) => t.type === 'credit').reduce((sum: number, t: Transaction) => sum + Math.abs(t.amount), 0))}
            </p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <p className="text-sm text-red-600">Total Expenses</p>
            <p className="text-xl font-bold text-red-700">
              {formatAmount(transactions.filter((t: Transaction) => t.type === 'debit').reduce((sum: number, t: Transaction) => sum + Math.abs(t.amount), 0))}
            </p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-600">Total Transactions</p>
            <p className="text-xl font-bold text-blue-700">{transactions.length}</p>
          </div>
        </div>

        <section className="flex w-full flex-col gap-6">
          {currentTransactions.length > 0 ? (
            <>
              <TransactionsTable 
                transactions={currentTransactions}
              />
              {totalPages > 1 && (
                <div className="my-4 w-full">
                  <Pagination totalPages={totalPages} page={currentPage} />
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center bg-gray-50 rounded-lg">
              <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No Transactions Yet</h3>
              <p className="text-gray-500">Your transaction history will appear here.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default TransactionHistory
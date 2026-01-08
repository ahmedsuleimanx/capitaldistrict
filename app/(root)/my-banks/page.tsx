import BankCard from '@/components/BankCard';
import HeaderBox from '@/components/HeaderBox'
import { getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import React from 'react'
import { formatAmount } from '@/lib/utils';

const MyBanks = async () => {
  const loggedIn = await getLoggedInUser();
  
  // Handle both Appwrite and Supabase user ID formats
  const userId = loggedIn?.$id || loggedIn?.user_id || loggedIn?.id;
  
  if (!userId) {
    return (
      <section className='flex'>
        <div className="my-banks">
          <HeaderBox 
            title="My Bank Accounts"
            subtext="Please log in to view your banking activities."
          />
        </div>
      </section>
    );
  }

  const accounts = await getAccounts({ userId });
  const accountsData = accounts?.data || [];
  
  // Calculate total balance across all accounts
  const totalBalance = accountsData.reduce((total: number, account: Account) => {
    return total + (account.currentBalance || 0);
  }, 0);

  // Get user display name
  const userName = loggedIn?.firstName || loggedIn?.first_name || 
    `${loggedIn?.firstName || loggedIn?.first_name || ''} ${loggedIn?.lastName || loggedIn?.last_name || ''}`.trim() || 
    'User';

  return (
    <section className='flex'>
      <div className="my-banks">
        <HeaderBox 
          title="My Bank Accounts"
          subtext="Effortlessly manage your banking activities."
        />

        {/* Account Summary */}
        <div className="my-banks-summary mb-8 p-6 bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl text-white">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-blue-100">Total Balance</p>
              <h2 className="text-3xl font-bold">{formatAmount(totalBalance)}</h2>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-100">Total Accounts</p>
              <h2 className="text-3xl font-bold">{accountsData.length}</h2>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="header-2">
            Your cards
          </h2>
          
          {accountsData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No Bank Accounts</h3>
              <p className="text-gray-500 max-w-md">
                You haven't connected any bank accounts yet. Add a bank account to start managing your finances.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-6">
              {accountsData.map((account: Account) => (
                <BankCard 
                  key={account.appwriteItemId || account.id}
                  account={account}
                  userName={userName}
                  showBalance={true}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default MyBanks
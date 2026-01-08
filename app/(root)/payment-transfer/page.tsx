import HeaderBox from '@/components/HeaderBox'
import PaymentTransferForm from '@/components/PaymentTransferForm'
import { getAccounts } from '@/lib/actions/bank.actions';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import React from 'react'

const Transfer = async () => {
  const loggedIn = await getLoggedInUser();
  
  // Handle both Appwrite and Supabase user ID formats
  const userId = loggedIn?.$id || loggedIn?.user_id || loggedIn?.id;
  
  if (!userId) {
    return (
      <section className="payment-transfer">
        <HeaderBox 
          title="Payment Transfer"
          subtext="Please log in to transfer funds."
        />
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-gray-500">You need to be logged in to make transfers.</p>
        </div>
      </section>
    );
  }

  const accounts = await getAccounts({ userId });
  const accountsData = accounts?.data || [];

  return (
    <section className="payment-transfer">
      <HeaderBox 
        title="Payment Transfer"
        subtext="Please provide any specific details or notes related to the payment transfer"
      />

      <section className="size-full pt-5">
        <PaymentTransferForm 
          accounts={accountsData} 
          user={loggedIn}
        />
      </section>
    </section>
  )
}

export default Transfer
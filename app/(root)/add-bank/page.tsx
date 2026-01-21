import AddBankForm from '@/components/AddBankForm';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';

export default async function AddBankPage() {
  const user = await getLoggedInUser();
  
  if (!user) {
    redirect('/sign-in');
  }

  return (
    <section className="flex-center size-full max-sm:px-6">
      <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl shadow-xl border border-gray-100">
        <AddBankForm userId={user.id} />
      </div>
    </section>
  );
}

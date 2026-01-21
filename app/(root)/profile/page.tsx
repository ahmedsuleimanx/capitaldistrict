import ProfileForm from '@/components/ProfileForm';
import { getLoggedInUser } from '@/lib/actions/user.actions';
import { redirect } from 'next/navigation';
import { ArrowLeft, User, Shield } from 'lucide-react';
import Link from 'next/link';

export default async function ProfilePage() {
  const user = await getLoggedInUser();
  
  if (!user) {
    redirect('/sign-in');
  }

  return (
    <section className="profile-page">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link 
            href="/"
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Profile Settings</h1>
            <p className="text-sm text-gray-500">Manage your account information and security</p>
          </div>
        </div>

        {/* Profile Content */}
        <div className="space-y-6">
          {/* User Avatar Card */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-3xl font-bold">
                {(user.firstName || user.first_name || 'U')[0]?.toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {user.firstName || user.first_name} {user.lastName || user.last_name}
                </h2>
                <p className="text-blue-100">{user.email}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm text-blue-100">Verified Account</span>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <ProfileForm user={user} />
        </div>
      </div>
    </section>
  );
}

import MobileNav from "@/components/MobileNav";
import Sidebar from "@/components/Sidebar";
import { DashboardInfoFooter } from "@/components/Footer";
import { getLoggedInUser } from "@/lib/actions/user.actions";
import Image from "next/image";
import { redirect } from "next/navigation";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const loggedIn = await getLoggedInUser();

  if(!loggedIn) redirect('/sign-in')

  return (
    <main className="flex h-screen w-full font-inter">
      <Sidebar user={loggedIn} />

      <div className="flex size-full flex-col">
        {/* Mobile Header */}
        <div className="root-layout">
          <div className="flex items-center gap-2">
            <Image 
              src="/icons/logo.png" 
              width={36} 
              height={36} 
              alt="Capital District Savings Bank" 
              className="rounded-lg"
            />
            <span className="text-sm font-semibold text-gray-900 hidden xs:inline">Capital District</span>
          </div>
          <MobileNav user={loggedIn} />
        </div>
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-auto">
          {children}
          <div className="px-4 sm:px-8 pb-6">
            <DashboardInfoFooter />
          </div>
        </div>
      </div>
    </main>
  );
}

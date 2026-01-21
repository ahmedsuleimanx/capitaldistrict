import Image from "next/image";
import { PublicFooter } from "@/components/Footer";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex flex-col min-h-screen w-full font-inter">
      <div className="flex flex-1 w-full justify-between">
        {children}
        <div className="auth-asset">
          <div className="relative w-full h-full min-h-[600px]">
            <Image 
              src="https://images.unsplash.com/photo-1560472355-536de3962603?w=800&q=80"
              alt="Professional banking - modern financial services"
              fill
              className="rounded-l-xl object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/60 to-transparent rounded-l-xl" />
            <div className="absolute bottom-8 left-8 right-8 text-white">
              <h2 className="text-2xl font-bold mb-2">Secure Banking</h2>
              <p className="text-sm text-blue-100">Your trusted partner for financial growth and security.</p>
            </div>
          </div>
        </div>
      </div>
      <PublicFooter />
    </main>
  );
}

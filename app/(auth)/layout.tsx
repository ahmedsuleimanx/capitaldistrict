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
          <div>
            <Image 
              src="/icons/auth-image.svg"
              alt="Auth image"
              width={500}
              height={500}
              className="rounded-l-xl object-contain"
            />
          </div>
        </div>
      </div>
      <PublicFooter />
    </main>
  );
}

'use client'

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { sidebarLinks } from "@/constants"
import { cn } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Footer from "./Footer"
import PlaidLink from "./PlaidLink"

const MobileNav = ({ user }: MobileNavProps) => {
  const pathname = usePathname();

  return (
    <section>
      <Sheet>
        <SheetTrigger asChild>
          <button 
            className="cursor-pointer p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Open navigation menu"
          >
            <Image
              src="/icons/hamburger.svg"
              width={30}
              height={30}
              alt="menu"
            />
          </button>
        </SheetTrigger>
        <SheetContent 
          side="left" 
          className="border-none bg-white w-[280px] sm:w-[320px] p-0"
        >
          {/* Header with Logo */}
          <div className="border-b border-gray-100 px-4 py-5">
            <Link href="/" className="cursor-pointer flex items-center gap-3">
              <Image 
                src="/icons/logo.png"
                width={40}
                height={40}
                alt="Capital District Savings Bank logo"
                className="rounded-lg"
              />
              <div className="flex flex-col">
                <h1 className="text-lg font-bold text-gray-900 leading-tight">
                  Capital District
                </h1>
                <span className="text-xs text-gray-500">Savings Bank</span>
              </div>
            </Link>
          </div>

          {/* Navigation Content */}
          <div className="flex flex-col h-[calc(100vh-85px)] justify-between">
            {/* Navigation Links */}
            <nav className="flex flex-col gap-1 p-4">
              {sidebarLinks.map((item) => {
                const isActive = pathname === item.route || pathname.startsWith(`${item.route}/`)

                return (
                  <SheetClose asChild key={item.route}>
                    <Link 
                      href={item.route}
                      className={cn(
                        'flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200',
                        'hover:bg-gray-50 active:scale-[0.98]',
                        { 'bg-bank-gradient shadow-md': isActive }
                      )}
                    >
                      <Image 
                        src={item.imgURL}
                        alt={item.label}
                        width={24}
                        height={24}
                        className={cn({
                          'brightness-[3] invert-0': isActive
                        })}
                      />
                      <span className={cn(
                        "text-base font-medium",
                        isActive ? "text-white" : "text-gray-700"
                      )}>
                        {item.label}
                      </span>
                    </Link>
                  </SheetClose>
                )
              })}

              {/* Connect Bank Button */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <PlaidLink user={user} />
              </div>
            </nav>

            {/* Footer with User Info */}
            <div className="border-t border-gray-100 p-4 bg-gray-50">
              <Footer user={user} type="mobile" />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  )
}

export default MobileNav
'use client'

import { sidebarLinks } from '@/constants'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Footer from './Footer'
import PlaidLink from './PlaidLink'
import { Plus } from 'lucide-react'

const Sidebar = ({ user }: SiderbarProps) => {
  const pathname = usePathname();

  return (
    <aside className="sidebar group/sidebar">
      {/* Logo Section */}
      <div className="flex flex-col h-full">
        {/* Bank Identity */}
        <div className="flex-shrink-0 px-2 mb-6">
          <Link href="/" className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-all duration-200">
            <div className="relative flex-shrink-0 w-10 h-10 rounded-xl overflow-hidden shadow-lg">
              <Image 
                src="/icons/logo.png"
                alt="Capital District Savings Bank"
                fill
                className="object-cover"
              />
            </div>
            <div className="max-xl:hidden flex flex-col overflow-hidden">
              <span className="text-sm font-bold text-gray-900 leading-tight truncate">
                Capital District
              </span>
              <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">
                Savings Bank
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-2 space-y-1">
          {sidebarLinks.map((item) => {
            const isActive = pathname === item.route || pathname.startsWith(`${item.route}/`)

            return (
              <Link 
                href={item.route} 
                key={item.label}
                className={cn(
                  'group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
                  'hover:bg-gray-100',
                  isActive 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg shadow-blue-200' 
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                <div className={cn(
                  'relative w-5 h-5 flex-shrink-0 transition-transform duration-200',
                  !isActive && 'group-hover:scale-110'
                )}>
                  <Image 
                    src={item.imgURL}
                    alt={item.label}
                    fill
                    className={cn(
                      'transition-all duration-200',
                      isActive ? 'brightness-0 invert' : 'opacity-70 group-hover:opacity-100'
                    )}
                  />
                </div>
                <span className={cn(
                  'max-xl:hidden text-sm font-medium transition-colors duration-200 whitespace-nowrap',
                  isActive ? 'text-white' : 'text-gray-700 group-hover:text-gray-900'
                )}>
                  {item.label}
                </span>
              </Link>
            )
          })}

          {/* Connect Bank Button */}
          <div className="pt-4 mt-4 border-t border-gray-100">
            <PlaidLink user={user} variant="sidebar" />
          </div>
        </nav>

        {/* Footer - User Section */}
        <div className="flex-shrink-0 mt-auto pt-4 px-2 border-t border-gray-100">
          <Footer user={user} />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
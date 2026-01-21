'use client'

import { logoutAccount } from '@/lib/actions/user.actions'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import React from 'react'
import { MapPin, Phone, Mail, Clock, ShieldCheck } from 'lucide-react'

// Bank contact information - used across the application
export const BANK_CONTACT_INFO = {
  name: 'Capital District Savings Bank',
  street: '401 East Las Olas Boulevard',
  city: 'Fort Lauderdale',
  state: 'FL',
  postalCode: '33301',
  country: 'USA',
  phone: '(954) 892-4500',
  email: 'capitaldistrictsb@outlook.com',
  hours: 'Mon-Fri: 9:00 AM - 5:00 PM EST',
  // fdic: 'FDIC Certificate #57321 — Member since 1934',
}

// Dashboard/Sidebar Footer (existing functionality)
const Footer = ({ user, type = 'desktop' }: FooterProps) => {
  const router = useRouter();

  const handleLogOut = async () => {
    const loggedOut = await logoutAccount();

    if(loggedOut) router.push('/sign-in')
  }

  // Support both camelCase and snake_case field names
  const firstName = user?.firstName || user?.first_name || '';
  const lastName = user?.lastName || user?.last_name || '';
  const displayName = firstName || lastName || 'User';

  return (
    <footer className="footer">
      <div className={type === 'mobile' ? 'footer_name-mobile' : 'footer_name'}>
        <p className="text-base font-semibold text-white">
          {displayName[0]?.toUpperCase() || 'U'}
        </p>
      </div>

      <div className={type === 'mobile' ? 'footer_email-mobile' : 'footer_email'}>
          <h1 className="text-14 truncate text-gray-900 font-semibold">
            {displayName}
          </h1>
          <p className="text-12 truncate font-normal text-gray-500">
            {user?.email}
          </p>
      </div>

      <button 
        onClick={handleLogOut}
        className="footer_image p-2 hover:bg-gray-100 rounded-lg transition-colors"
        aria-label="Log out"
      >
        <Image src="/icons/logout.svg" fill alt="logout" />
      </button>
    </footer>
  )
}

// Public-facing footer with bank contact information
export const PublicFooter = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Image 
                src="/icons/logo.png" 
                alt="Capital District Savings Bank" 
                width={32} 
                height={32}
                className="brightness-0 invert"
              />
              <h3 className="text-xl font-bold">Capital District Savings Bank</h3>
            </div>
            <p className="text-gray-400 text-sm">
              Your trusted partner in personal and business banking since 1934. Secure, reliable, and always here for you.
            </p>
            {/* <div className="flex items-center gap-2 text-xs text-gray-500">
              <ShieldCheck className="w-4 h-4 text-green-400" />
              <span>{BANK_CONTACT_INFO.fdic}</span>
            </div> */}
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">Contact Us</h4>
            <div className="space-y-3 text-gray-400 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0 text-blue-400" />
                <div>
                  <p>{BANK_CONTACT_INFO.street}</p>
                  <p>{BANK_CONTACT_INFO.city}, {BANK_CONTACT_INFO.state} {BANK_CONTACT_INFO.postalCode}</p>
                  <p>{BANK_CONTACT_INFO.country}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 flex-shrink-0 text-blue-400" />
                <a href={`tel:${BANK_CONTACT_INFO.phone}`} className="hover:text-white transition-colors">
                  {BANK_CONTACT_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 flex-shrink-0 text-blue-400" />
                <a href={`mailto:${BANK_CONTACT_INFO.email}`} className="hover:text-white transition-colors">
                  {BANK_CONTACT_INFO.email}
                </a>
              </div>
            </div>
          </div>

          {/* Support Hours */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">Customer Support</h4>
            <div className="space-y-3 text-gray-400 text-sm">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 flex-shrink-0 text-blue-400" />
                <p>{BANK_CONTACT_INFO.hours}</p>
              </div>
              <p className="text-gray-500">
                For urgent matters outside business hours, please call our 24/7 emergency line.
              </p>
              <div className="pt-2">
                <p className="text-xs text-gray-500">
                  Need help? Contact our support team for any banking inquiries or complaints.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © {currentYear} Capital District Savings Bank. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Security</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

// Dashboard info footer with bank contact (for dashboard pages)
export const DashboardInfoFooter = () => {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200">
      <div className="flex flex-wrap justify-between items-center gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span className="font-medium text-gray-700">Capital District Savings Bank</span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">{BANK_CONTACT_INFO.street}, {BANK_CONTACT_INFO.city}, {BANK_CONTACT_INFO.state} {BANK_CONTACT_INFO.postalCode}</span>
        </div>
        <div className="flex items-center gap-4">
          <a href={`mailto:${BANK_CONTACT_INFO.email}`} className="flex items-center gap-1 hover:text-blue-600 transition-colors">
            <Mail className="w-3 h-3" />
            {BANK_CONTACT_INFO.email}
          </a>
          <span className="hidden sm:inline">|</span>
          <a href={`mailto:${BANK_CONTACT_INFO.email}`} className="hover:text-blue-600 transition-colors">
            Contact Support
          </a>
        </div>
      </div>
      {/* <div className="mt-2 text-xs text-gray-400">
        {BANK_CONTACT_INFO.fdic}
      </div> */}
    </div>
  )
}

export default Footer
'use client'

import React, { useState } from 'react'
import { Button } from './ui/button'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Plus, Building2 } from 'lucide-react'

interface PlaidLinkProps {
  user: any;
  variant?: 'primary' | 'ghost' | 'sidebar' | 'default';
}

const PlaidLink = ({ user, variant = 'default' }: PlaidLinkProps) => {
  const router = useRouter();
  
  // Instead of using Plaid, navigate to our add-bank page
  const handleConnectBank = () => {
    router.push('/add-bank');
  };
  
  if (variant === 'primary') {
    return (
      <Button
        onClick={handleConnectBank}
        className="plaidlink-primary"
      >
        Connect bank
      </Button>
    );
  }
  
  if (variant === 'ghost') {
    return (
      <Button 
        onClick={handleConnectBank} 
        variant="ghost" 
        className="plaidlink-ghost"
      >
        <Image 
          src="/icons/connect-bank.svg"
          alt="connect bank"
          width={24}
          height={24}
        />
        <p className='hidden text-[16px] font-semibold text-black-2 xl:block'>Connect bank</p>
      </Button>
    );
  }
  
  if (variant === 'sidebar') {
    return (
      <Link 
        href="/add-bank"
        className="group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 bg-gray-50 hover:bg-blue-50 border border-dashed border-gray-200 hover:border-blue-300"
      >
        <div className="w-5 h-5 flex items-center justify-center rounded-md bg-white group-hover:bg-blue-100 transition-colors">
          <Plus className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600 transition-colors" />
        </div>
        <span className="max-xl:hidden text-sm font-medium text-gray-500 group-hover:text-blue-600 transition-colors">
          Add Bank
        </span>
      </Link>
    );
  }
  
  // Default variant
  return (
    <Button 
      onClick={handleConnectBank} 
      className="plaidlink-default"
    >
      <Image 
        src="/icons/connect-bank.svg"
        alt="connect bank"
        width={24}
        height={24}
      />
      <p className='text-[16px] font-semibold text-black-2'>Connect bank</p>
    </Button>
  );
}

export default PlaidLink
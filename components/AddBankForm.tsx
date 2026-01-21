'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Building2, 
  CreditCard, 
  AlertCircle, 
  CheckCircle2,
  Loader2,
  ArrowLeft,
  Shield,
  Lock
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

// Common bank options with real SVG icons
const BANK_OPTIONS = [
  { name: 'Chase Bank', icon: '/icons/chase.svg' },
  { name: 'Bank of America', icon: '/icons/bankofamerica.svg' },
  { name: 'Wells Fargo', icon: '/icons/wellsfargo.svg' },
  { name: 'Citibank', icon: '/icons/citibank.svg' },
  { name: 'US Bank', icon: '/icons/usbank.svg' },
  { name: 'PNC Bank', icon: '/icons/pncbank.svg' },
];

interface AddBankFormProps {
  userId: string;
}

export default function AddBankForm({ userId }: AddBankFormProps) {
  const router = useRouter();
  const [step, setStep] = useState<'select' | 'credentials' | 'processing' | 'success' | 'error'>('select');
  const [selectedBank, setSelectedBank] = useState<string>('');
  const [customBankName, setCustomBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [routingNumber, setRoutingNumber] = useState('');
  const [accountType, setAccountType] = useState<'checking' | 'savings'>('savings');
  const [error, setError] = useState('');

  const handleBankSelect = (bankName: string) => {
    setSelectedBank(bankName);
    setStep('credentials');
  };

  const handleCustomBank = () => {
    if (customBankName.trim()) {
      setSelectedBank(customBankName);
      setStep('credentials');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStep('processing');

    try {
      // Validate inputs
      if (!accountNumber || accountNumber.length < 8) {
        throw new Error('Please enter a valid account number (at least 8 digits)');
      }
      if (!routingNumber || routingNumber.length !== 9) {
        throw new Error('Please enter a valid 9-digit routing number');
      }

      // Call the API to add the bank
      const response = await fetch('/api/banks/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          bankName: selectedBank,
          accountNumber: accountNumber.slice(-4), // Only store last 4 digits
          routingNumber: routingNumber.slice(-4), // Only store last 4 digits
          accountType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add bank account');
      }

      setStep('success');
      
      // Redirect after success
      setTimeout(() => {
        router.push('/my-banks');
        router.refresh();
      }, 2000);

    } catch (err: any) {
      setError(err.message);
      setStep('error');
    }
  };

  // Step: Select Bank
  if (step === 'select') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-8">
          <Link 
            href="/"
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Add Bank Account</h1>
            <p className="text-sm text-gray-500">Select your bank to get started</p>
          </div>
        </div>

        {/* Security Notice */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900">Bank-level security</p>
            <p className="text-xs text-blue-700">Your credentials are encrypted and never stored on our servers.</p>
          </div>
        </div>

        {/* Bank Options */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {BANK_OPTIONS.map((bank) => (
            <button
              key={bank.name}
              onClick={() => handleBankSelect(bank.name)}
              className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-gray-100 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
            >
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-md border border-gray-100">
                <Image
                  src={bank.icon}
                  alt={bank.name}
                  width={32}
                  height={32}
                  className="object-contain"
                />
              </div>
              <span className="text-xs font-medium text-gray-700 group-hover:text-blue-700 text-center">
                {bank.name}
              </span>
            </button>
          ))}
        </div>

        {/* Custom Bank */}
        <div className="pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500 mb-3">Don&apos;t see your bank? Enter it manually:</p>
          <div className="flex gap-2">
            <Input
              placeholder="Enter bank name"
              value={customBankName}
              onChange={(e) => setCustomBankName(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleCustomBank}
              disabled={!customBankName.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Continue
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Step: Enter Credentials
  if (step === 'credentials') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-8">
          <button 
            onClick={() => setStep('select')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Link {selectedBank}</h1>
            <p className="text-sm text-gray-500">Enter your account details</p>
          </div>
        </div>

        {/* Security Badge */}
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-100">
          <Lock className="w-4 h-4 text-green-600" />
          <span className="text-sm text-green-700">256-bit SSL encrypted connection</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Account Type */}
          <div className="space-y-2">
            <Label>Account Type</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccountType('checking')}
                className={`p-3 rounded-xl border-2 transition-all ${
                  accountType === 'checking' 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className={`text-sm font-medium ${accountType === 'checking' ? 'text-blue-700' : 'text-gray-700'}`}>
                  Checking
                </span>
              </button>
              <button
                type="button"
                onClick={() => setAccountType('savings')}
                className={`p-3 rounded-xl border-2 transition-all ${
                  accountType === 'savings' 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className={`text-sm font-medium ${accountType === 'savings' ? 'text-blue-700' : 'text-gray-700'}`}>
                  Savings
                </span>
              </button>
            </div>
          </div>

          {/* Routing Number */}
          <div className="space-y-2">
            <Label htmlFor="routing">Routing Number (9 digits)</Label>
            <Input
              id="routing"
              type="text"
              placeholder="123456789"
              value={routingNumber}
              onChange={(e) => setRoutingNumber(e.target.value.replace(/\D/g, '').slice(0, 9))}
              maxLength={9}
              className="text-lg tracking-wider"
            />
          </div>

          {/* Account Number */}
          <div className="space-y-2">
            <Label htmlFor="account">Account Number</Label>
            <Input
              id="account"
              type="text"
              placeholder="Enter account number"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 17))}
              maxLength={17}
              className="text-lg tracking-wider"
            />
          </div>

          <Button 
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 h-12 text-base font-semibold"
          >
            <CreditCard className="w-5 h-5 mr-2" />
            Link Account
          </Button>
        </form>

        <p className="text-xs text-center text-gray-400">
          By linking your account, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    );
  }

  // Step: Processing
  if (step === 'processing') {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Linking your account...</h2>
        <p className="text-sm text-gray-500">This may take a few moments</p>
      </div>
    );
  }

  // Step: Success
  if (step === 'success') {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Account Linked!</h2>
        <p className="text-sm text-gray-500">Your {selectedBank} account has been successfully connected.</p>
        <p className="text-xs text-gray-400">Redirecting to your banks...</p>
      </div>
    );
  }

  // Step: Error
  if (step === 'error') {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Connection Failed</h2>
        <p className="text-sm text-red-600 text-center max-w-sm">{error}</p>
        <Button 
          onClick={() => setStep('credentials')}
          variant="outline"
        >
          Try Again
        </Button>
      </div>
    );
  }

  return null;
}

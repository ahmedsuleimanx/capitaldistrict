"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ArrowRightLeft, Users, Building2, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { createTransaction } from "@/lib/actions/transaction.actions";
import { formatAmount } from "@/lib/utils";

import { BankDropdown } from "./BankDropdown";
import { Button } from "./ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

// Transfer type tabs
type TransferType = 'local' | 'between' | 'external';

// Form schemas for different transfer types
const localTransferSchema = z.object({
  recipientEmail: z.string().email("Invalid email address"),
  amount: z.string().min(1, "Amount is required"),
  note: z.string().optional(),
  senderBank: z.string().min(1, "Please select a source account"),
});

const betweenAccountsSchema = z.object({
  sourceAccount: z.string().min(1, "Please select source account"),
  destinationAccount: z.string().min(1, "Please select destination account"),
  amount: z.string().min(1, "Amount is required"),
  note: z.string().optional(),
});

const externalTransferSchema = z.object({
  recipientName: z.string().min(2, "Recipient name is required"),
  recipientBank: z.string().min(2, "Bank name is required"),
  recipientAccountNumber: z.string().min(6, "Account number is required"),
  recipientRoutingNumber: z.string().optional(),
  amount: z.string().min(1, "Amount is required"),
  note: z.string().optional(),
  senderBank: z.string().min(1, "Please select a source account"),
});

interface PaymentTransferFormProps {
  accounts: Account[];
  user?: any;
}

// List of users restricted from making transfers
// These users cannot make any form of funds transfer
const RESTRICTED_USERS = [
  {
    userId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    email: 'byranyisha@gmail.com',
    reason: 'Account under review. Please contact customer support for assistance.',
  },
];

// Check if a user is restricted from making transfers
const isUserRestricted = (user: any): { restricted: boolean; reason: string } => {
  if (!user) return { restricted: false, reason: '' };
  
  const userEmail = user?.email?.toLowerCase();
  const userId = user?.id || user?.$id || user?.user_id;
  
  const restrictedUser = RESTRICTED_USERS.find(
    (ru) => ru.email.toLowerCase() === userEmail || ru.userId === userId
  );
  
  if (restrictedUser) {
    return { restricted: true, reason: restrictedUser.reason };
  }
  
  return { restricted: false, reason: '' };
};

const PaymentTransferForm = ({ accounts = [], user }: PaymentTransferFormProps) => {
  const router = useRouter();
  const [transferType, setTransferType] = useState<TransferType>('local');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check if user is restricted from making transfers
  const { restricted: isRestricted, reason: restrictionReason } = isUserRestricted(user);

  // Local transfer form
  const localForm = useForm<z.infer<typeof localTransferSchema>>({
    resolver: zodResolver(localTransferSchema),
    defaultValues: {
      recipientEmail: "",
      amount: "",
      note: "",
      senderBank: accounts[0]?.appwriteItemId || accounts[0]?.id || "",
    },
  });

  // Between accounts form
  const betweenForm = useForm<z.infer<typeof betweenAccountsSchema>>({
    resolver: zodResolver(betweenAccountsSchema),
    defaultValues: {
      sourceAccount: accounts[0]?.appwriteItemId || accounts[0]?.id || "",
      destinationAccount: "",
      amount: "",
      note: "",
    },
  });

  // External transfer form
  const externalForm = useForm<z.infer<typeof externalTransferSchema>>({
    resolver: zodResolver(externalTransferSchema),
    defaultValues: {
      recipientName: "",
      recipientBank: "",
      recipientAccountNumber: "",
      recipientRoutingNumber: "",
      amount: "",
      note: "",
      senderBank: accounts[0]?.appwriteItemId || accounts[0]?.id || "",
    },
  });

  // Handle local transfer
  const handleLocalTransfer = async (data: z.infer<typeof localTransferSchema>) => {
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const amount = parseFloat(data.amount);
      const sourceAccount = accounts.find(a => (a.appwriteItemId || a.id) === data.senderBank);
      
      if (!sourceAccount) {
        throw new Error("Source account not found");
      }

      if (amount > (sourceAccount.currentBalance || 0)) {
        throw new Error("Insufficient balance");
      }

      // Create the transfer transaction
      const transaction = await createTransaction({
        name: data.note || `Transfer to ${data.recipientEmail}`,
        amount: data.amount,
        senderId: user?.id || user?.$id,
        senderBankId: data.senderBank,
        receiverId: null, // Will be looked up by email
        receiverBankId: null,
        email: data.recipientEmail,
      });

      if (transaction) {
        setSuccessMessage(`Successfully transferred ${formatAmount(amount)} to ${data.recipientEmail}`);
        localForm.reset();
        setTimeout(() => {
          router.push("/");
        }, 2000);
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Transfer failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle between accounts transfer
  const handleBetweenAccountsTransfer = async (data: z.infer<typeof betweenAccountsSchema>) => {
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (data.sourceAccount === data.destinationAccount) {
        throw new Error("Source and destination accounts cannot be the same");
      }

      const amount = parseFloat(data.amount);
      const sourceAccount = accounts.find(a => (a.appwriteItemId || a.id) === data.sourceAccount);
      const destAccount = accounts.find(a => (a.appwriteItemId || a.id) === data.destinationAccount);

      if (!sourceAccount || !destAccount) {
        throw new Error("Account not found");
      }

      if (amount > (sourceAccount.currentBalance || 0)) {
        throw new Error("Insufficient balance");
      }

      // Create the transfer transaction
      const transaction = await createTransaction({
        name: data.note || `Transfer between accounts`,
        amount: data.amount,
        senderId: user?.id || user?.$id,
        senderBankId: data.sourceAccount,
        receiverId: user?.id || user?.$id,
        receiverBankId: data.destinationAccount,
        email: user?.email,
      });

      if (transaction) {
        setSuccessMessage(`Successfully transferred ${formatAmount(amount)} between your accounts`);
        betweenForm.reset();
        setTimeout(() => {
          router.push("/");
        }, 2000);
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Transfer failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle external transfer
  const handleExternalTransfer = async (data: z.infer<typeof externalTransferSchema>) => {
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const amount = parseFloat(data.amount);
      const sourceAccount = accounts.find(a => (a.appwriteItemId || a.id) === data.senderBank);

      if (!sourceAccount) {
        throw new Error("Source account not found");
      }

      if (amount > (sourceAccount.currentBalance || 0)) {
        throw new Error("Insufficient balance");
      }

      // Create the transfer transaction (external transfers would typically go to a queue)
      const transaction = await createTransaction({
        name: data.note || `External transfer to ${data.recipientName}`,
        amount: data.amount,
        senderId: user?.id || user?.$id,
        senderBankId: data.senderBank,
        receiverId: null,
        receiverBankId: null,
        email: null,
      });

      if (transaction) {
        setSuccessMessage(`External transfer of ${formatAmount(amount)} to ${data.recipientName} has been queued for processing`);
        externalForm.reset();
        setTimeout(() => {
          router.push("/");
        }, 2000);
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Transfer failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Tab button component
  const TabButton = ({ type, icon: Icon, label, description }: { 
    type: TransferType; 
    icon: any; 
    label: string;
    description: string;
  }) => (
    <button
      type="button"
      onClick={() => {
        setTransferType(type);
        setSuccessMessage(null);
        setErrorMessage(null);
      }}
      className={`flex-1 p-4 rounded-lg border-2 transition-all ${
        transferType === type 
          ? 'border-blue-500 bg-blue-50' 
          : 'border-gray-200 hover:border-gray-300 bg-white'
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <Icon className={`w-8 h-8 mb-2 ${transferType === type ? 'text-blue-600' : 'text-gray-500'}`} />
        <h3 className={`font-semibold ${transferType === type ? 'text-blue-600' : 'text-gray-700'}`}>
          {label}
        </h3>
        <p className="text-xs text-gray-500 mt-1">{description}</p>
      </div>
    </button>
  );

  // Check if user is restricted from making transfers
  if (isRestricted) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center bg-red-50 rounded-lg border border-red-200">
        <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
        <h3 className="text-lg font-semibold text-red-700 mb-2">Transfer Restricted</h3>
        <p className="text-red-600 max-w-md mb-4">
          {restrictionReason}
        </p>
        <div className="mt-4 p-4 bg-white rounded-lg border border-red-100 text-sm text-gray-600">
          <p className="font-medium text-gray-700 mb-2">Need Help?</p>
          <p>Call us at: <span className="font-semibold">(954) 892-4500</span></p>
          <p>401 East Las Olas Boulevard, Fort Lauderdale, FL 33301</p>
        </div>
      </div>
    );
  }

  // Check if accounts are available
  if (!accounts || accounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center bg-gray-50 rounded-lg">
        <Building2 className="w-16 h-16 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Bank Accounts</h3>
        <p className="text-gray-500 max-w-md">
          You need at least one bank account to make transfers. Add a bank account to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Success/Error Messages */}
      {successMessage && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          <CheckCircle2 className="w-6 h-6" />
          <p>{successMessage}</p>
        </div>
      )}
      {errorMessage && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          <AlertCircle className="w-6 h-6" />
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Transfer Type Tabs */}
      <div className="flex gap-4">
        <TabButton 
          type="local" 
          icon={Users} 
          label="Local Transfer" 
          description="Send to same bank users"
        />
        <TabButton 
          type="between" 
          icon={ArrowRightLeft} 
          label="Between Accounts" 
          description="Move between your accounts"
        />
        <TabButton 
          type="external" 
          icon={Building2} 
          label="External Transfer" 
          description="Send to other banks"
        />
      </div>

      {/* Account Balance Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-4 text-white">
        <p className="text-sm text-blue-100">Available Balance</p>
        <p className="text-2xl font-bold">
          {formatAmount(accounts.reduce((sum, acc) => sum + (acc.currentBalance || 0), 0))}
        </p>
        <p className="text-xs text-blue-200 mt-1">Across {accounts.length} account(s)</p>
      </div>

      {/* Local Transfer Form */}
      {transferType === 'local' && (
        <Form {...localForm}>
          <form onSubmit={localForm.handleSubmit(handleLocalTransfer)} className="flex flex-col gap-4">
            <div className="bg-white rounded-lg border p-6 space-y-6">
              <FormField
                control={localForm.control}
                name="senderBank"
                render={() => (
                  <FormItem>
                    <FormLabel className="text-14 font-medium text-gray-700">
                      From Account
                    </FormLabel>
                    <FormControl>
                      <BankDropdown
                        accounts={accounts}
                        setValue={localForm.setValue}
                        otherStyles="!w-full"
                      />
                    </FormControl>
                    <FormMessage className="text-12 text-red-500" />
                  </FormItem>
                )}
              />

              <FormField
                control={localForm.control}
                name="recipientEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-14 font-medium text-gray-700">
                      Recipient Email
                    </FormLabel>
                    <FormDescription className="text-12 text-gray-500">
                      Enter the email of the Capital District Savings Bank user you want to send money to
                    </FormDescription>
                    <FormControl>
                      <Input
                        placeholder="recipient@email.com"
                        className="input-class"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-12 text-red-500" />
                  </FormItem>
                )}
              />

              <FormField
                control={localForm.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-14 font-medium text-gray-700">
                      Amount
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          min="0.01"
                          placeholder="0.00"
                          className="input-class pl-8"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-12 text-red-500" />
                  </FormItem>
                )}
              />

              <FormField
                control={localForm.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-14 font-medium text-gray-700">
                      Note (Optional)
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="What's this payment for?"
                        className="input-class"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="payment-transfer_btn" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" /> &nbsp; Processing...
                </>
              ) : (
                "Send Money"
              )}
            </Button>
          </form>
        </Form>
      )}

      {/* Between Accounts Form */}
      {transferType === 'between' && (
        <Form {...betweenForm}>
          <form onSubmit={betweenForm.handleSubmit(handleBetweenAccountsTransfer)} className="flex flex-col gap-4">
            <div className="bg-white rounded-lg border p-6 space-y-6">
              {accounts.length < 2 ? (
                <div className="text-center py-8">
                  <ArrowRightLeft className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">You need at least 2 accounts to transfer between them</p>
                </div>
              ) : (
                <>
                  <FormField
                    control={betweenForm.control}
                    name="sourceAccount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-14 font-medium text-gray-700">
                          From Account
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select source account" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {accounts.map((account) => (
                              <SelectItem 
                                key={account.appwriteItemId || account.id} 
                                value={account.appwriteItemId || account.id || ''}
                              >
                                <div className="flex justify-between items-center w-full">
                                  <span>{account.name}</span>
                                  <span className="text-blue-600 ml-4">{formatAmount(account.currentBalance || 0)}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-12 text-red-500" />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-center">
                    <div className="bg-gray-100 rounded-full p-2">
                      <ArrowRightLeft className="w-6 h-6 text-gray-500 rotate-90" />
                    </div>
                  </div>

                  <FormField
                    control={betweenForm.control}
                    name="destinationAccount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-14 font-medium text-gray-700">
                          To Account
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select destination account" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {accounts.map((account) => (
                              <SelectItem 
                                key={account.appwriteItemId || account.id} 
                                value={account.appwriteItemId || account.id || ''}
                              >
                                <div className="flex justify-between items-center w-full">
                                  <span>{account.name}</span>
                                  <span className="text-blue-600 ml-4">{formatAmount(account.currentBalance || 0)}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-12 text-red-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={betweenForm.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-14 font-medium text-gray-700">
                          Amount
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <Input
                              type="number"
                              step="0.01"
                              min="0.01"
                              placeholder="0.00"
                              className="input-class pl-8"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage className="text-12 text-red-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={betweenForm.control}
                    name="note"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-14 font-medium text-gray-700">
                          Note (Optional)
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="What's this transfer for?"
                            className="input-class"
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </>
              )}
            </div>

            {accounts.length >= 2 && (
              <Button type="submit" className="payment-transfer_btn" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" /> &nbsp; Processing...
                  </>
                ) : (
                  "Transfer Between Accounts"
                )}
              </Button>
            )}
          </form>
        </Form>
      )}

      {/* External Transfer Form */}
      {transferType === 'external' && (
        <Form {...externalForm}>
          <form onSubmit={externalForm.handleSubmit(handleExternalTransfer)} className="flex flex-col gap-4">
            <div className="bg-white rounded-lg border p-6 space-y-6">
              <FormField
                control={externalForm.control}
                name="senderBank"
                render={() => (
                  <FormItem>
                    <FormLabel className="text-14 font-medium text-gray-700">
                      From Account
                    </FormLabel>
                    <FormControl>
                      <BankDropdown
                        accounts={accounts}
                        setValue={externalForm.setValue}
                        otherStyles="!w-full"
                      />
                    </FormControl>
                    <FormMessage className="text-12 text-red-500" />
                  </FormItem>
                )}
              />

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recipient Details</h3>
                
                <div className="space-y-4">
                  <FormField
                    control={externalForm.control}
                    name="recipientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-14 font-medium text-gray-700">
                          Recipient Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="John Smith"
                            className="input-class"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-12 text-red-500" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={externalForm.control}
                    name="recipientBank"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-14 font-medium text-gray-700">
                          Bank Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Commonwealth Bank"
                            className="input-class"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-12 text-red-500" />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={externalForm.control}
                      name="recipientAccountNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-14 font-medium text-gray-700">
                            Account Number
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="12345678"
                              className="input-class"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-12 text-red-500" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={externalForm.control}
                      name="recipientRoutingNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-14 font-medium text-gray-700">
                            BSB / Routing Number
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="123-456"
                              className="input-class"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <FormField
                control={externalForm.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-14 font-medium text-gray-700">
                      Amount
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          min="0.01"
                          placeholder="0.00"
                          className="input-class pl-8"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-12 text-red-500" />
                  </FormItem>
                )}
              />

              <FormField
                control={externalForm.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-14 font-medium text-gray-700">
                      Reference / Note
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Payment reference or note"
                        className="input-class"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* Transfer Fee Notice */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> External transfers may take 1-3 business days to process. A transfer fee may apply.
                </p>
              </div>
            </div>

            <Button type="submit" className="payment-transfer_btn" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" /> &nbsp; Processing...
                </>
              ) : (
                "Send External Transfer"
              )}
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
};

export default PaymentTransferForm;

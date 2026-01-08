"use client";

import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/components/ui/select";
import { formUrlQuery, formatAmount } from "@/lib/utils";

export const BankDropdown = ({
  accounts = [],
  setValue,
  otherStyles,
}: BankDropdownProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Safely get default account
  const defaultAccount = accounts && accounts.length > 0 ? accounts[0] : null;
  const [selected, setSelected] = useState<Account | null>(defaultAccount);

  // Update selected when accounts change
  useEffect(() => {
    if (accounts && accounts.length > 0 && !selected) {
      setSelected(accounts[0]);
    }
  }, [accounts, selected]);

  const handleBankChange = (id: string) => {
    if (!accounts || accounts.length === 0) return;
    
    const account = accounts.find((account) => 
      account.appwriteItemId === id || account.id === id
    );

    if (account) {
      setSelected(account);
      
      const newUrl = formUrlQuery({
        params: searchParams.toString(),
        key: "id",
        value: id,
      });
      router.push(newUrl, { scroll: false });

      if (setValue) {
        setValue("senderBank", id);
      }
    }
  };

  // Handle empty accounts
  if (!accounts || accounts.length === 0) {
    return (
      <div className={`flex items-center gap-3 p-3 bg-gray-100 rounded-lg ${otherStyles}`}>
        <Image
          src="/icons/credit-card.svg"
          width={20}
          height={20}
          alt="account"
        />
        <p className="text-gray-500">No bank accounts available</p>
      </div>
    );
  }

  // Get display values safely
  const selectedId = selected?.appwriteItemId || selected?.id || '';
  const selectedName = selected?.name || 'Select account';

  return (
    <Select
      defaultValue={selectedId}
      value={selectedId}
      onValueChange={(value) => handleBankChange(value)}
    >
      <SelectTrigger
        className={`flex w-full bg-white gap-3 md:w-[300px] ${otherStyles}`}
      >
        <Image
          src="/icons/credit-card.svg"
          width={20}
          height={20}
          alt="account"
        />
        <p className="line-clamp-1 w-full text-left">{selectedName}</p>
      </SelectTrigger>
      <SelectContent
        className={`w-full bg-white md:w-[300px] ${otherStyles}`}
        align="end"
      >
        <SelectGroup>
          <SelectLabel className="py-2 font-normal text-gray-500">
            Select a bank to display
          </SelectLabel>
          {accounts.map((account: Account) => {
            const accountId = account.appwriteItemId || account.id || '';
            return (
              <SelectItem
                key={accountId}
                value={accountId}
                className="cursor-pointer border-t"
              >
                <div className="flex flex-col">
                  <p className="text-16 font-medium">{account.name || 'Bank Account'}</p>
                  <p className="text-14 font-medium text-blue-600">
                    {formatAmount(account.currentBalance || 0)}
                  </p>
                </div>
              </SelectItem>
            );
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

'use server';

import { cookies } from "next/headers";
import { createAdminClient, createSessionClient } from "../supabase";
import { encryptId, extractCustomerIdFromUrl, parseStringify } from "../utils";
import { CountryCode, ProcessorTokenCreateRequest, ProcessorTokenCreateRequestProcessorEnum, Products } from "plaid";
import { plaidClient } from '@/lib/plaid';
import { revalidatePath } from "next/cache";
import { addFundingSource, createDwollaCustomer } from "./dwolla.actions";

export const getUserInfo = async ({ userId }: getUserInfoProps) => {
  try {
    const supabase = await createAdminClient();

    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.log('Error fetching user:', error);
      return null;
    }

    return parseStringify(user);
  } catch (error) {
    console.log(error);
    return null;
  }
}

export const signIn = async ({ email, password }: signInProps) => {
  try {
    const supabase = await createAdminClient();
    
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      console.error('Sign in error:', authError);
      throw authError;
    }

    const session = authData.session;
    
    if (session) {
      // Set cookies for session persistence
      cookies().set("sb-access-token", session.access_token, {
        path: "/",
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, // 1 week
      });

      cookies().set("sb-refresh-token", session.refresh_token, {
        path: "/",
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    const user = await getUserInfo({ userId: authData.user?.id || '' });

    return parseStringify(user);
  } catch (error) {
    console.error('Error', error);
    return null;
  }
}

export const signUp = async ({ password, ...userData }: SignUpParams) => {
  const { email, firstName, lastName } = userData;
  
  try {
    const supabase = await createAdminClient();

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
        },
      },
    });

    if (authError || !authData.user) {
      console.error('Error creating auth user:', authError);
      throw authError;
    }

    // For demo mode, skip Dwolla customer creation if it fails
    let dwollaCustomerUrl = '';
    let dwollaCustomerId = '';
    
    try {
      dwollaCustomerUrl = await createDwollaCustomer({
        ...userData,
        type: 'personal'
      }) || '';
      
      if (dwollaCustomerUrl) {
        dwollaCustomerId = extractCustomerIdFromUrl(dwollaCustomerUrl);
      }
    } catch (dwollaError) {
      console.log('Dwolla customer creation skipped (demo mode)');
    }

    // Create user profile in database
    const { data: newUser, error: dbError } = await supabase
      .from('users')
      .insert({
        user_id: authData.user.id,
        email,
        first_name: firstName,
        last_name: lastName,
        address1: userData.address1,
        city: userData.city,
        state: userData.state,
        postal_code: userData.postalCode,
        date_of_birth: userData.dateOfBirth,
        ssn: userData.ssn,
        dwolla_customer_url: dwollaCustomerUrl,
        dwolla_customer_id: dwollaCustomerId,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Error creating user profile:', dbError);
      throw dbError;
    }

    // Sign in to create session
    const { data: signInData } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInData.session) {
      cookies().set("sb-access-token", signInData.session.access_token, {
        path: "/",
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7,
      });

      cookies().set("sb-refresh-token", signInData.session.refresh_token, {
        path: "/",
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return parseStringify(newUser);
  } catch (error) {
    console.error('Error', error);
    return null;
  }
}

export async function getLoggedInUser() {
  try {
    const supabase = await createSessionClient();
    
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      console.log('No logged in user');
      return null;
    }

    const userInfo = await getUserInfo({ userId: user.id });

    return parseStringify(userInfo);
  } catch (error) {
    console.log(error);
    return null;
  }
}

export const logoutAccount = async () => {
  try {
    const supabase = await createSessionClient();

    cookies().delete('sb-access-token');
    cookies().delete('sb-refresh-token');

    await supabase.auth.signOut();
  } catch (error) {
    console.log(error);
    return null;
  }
}

export const createLinkToken = async (user: User) => {
  try {
    const clientUserId = user.$id || user.id || '';
    const firstName = user.firstName || user.first_name || '';
    const lastName = user.lastName || user.last_name || '';
    
    const tokenParams = {
      user: {
        client_user_id: clientUserId
      },
      client_name: `${firstName} ${lastName}`,
      products: ['auth'] as Products[],
      language: 'en',
      country_codes: ['US'] as CountryCode[],
    }

    const response = await plaidClient.linkTokenCreate(tokenParams);

    return parseStringify({ linkToken: response.data.link_token })
  } catch (error) {
    console.log(error);
    return null;
  }
}

export const createBankAccount = async ({
  userId,
  bankId,
  accountId,
  accessToken,
  fundingSourceUrl,
  shareableId,
}: createBankAccountProps) => {
  try {
    const supabase = await createAdminClient();

    // Get the user's profile ID from their auth user_id
    const { data: userProfile } = await supabase
      .from('users')
      .select('id')
      .eq('user_id', userId)
      .single();

    const { data: bankAccount, error } = await supabase
      .from('banks')
      .insert({
        user_id: userProfile?.id,
        bank_id: bankId,
        account_id: accountId,
        access_token: accessToken,
        funding_source_url: fundingSourceUrl,
        shareable_id: shareableId,
      })
      .select()
      .single();

    if (error) {
      console.log('Error creating bank account:', error);
      throw error;
    }

    return parseStringify(bankAccount);
  } catch (error) {
    console.log(error);
    return null;
  }
}

export const exchangePublicToken = async ({
  publicToken,
  user,
}: exchangePublicTokenProps) => {
  try {
    // Exchange public token for access token and item ID
    const response = await plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    const accessToken = response.data.access_token;
    const itemId = response.data.item_id;
    
    // Get account information from Plaid using the access token
    const accountsResponse = await plaidClient.accountsGet({
      access_token: accessToken,
    });

    const accountData = accountsResponse.data.accounts[0];

    // Create a processor token for Dwolla using the access token and account ID
    const request: ProcessorTokenCreateRequest = {
      access_token: accessToken,
      account_id: accountData.account_id,
      processor: "dwolla" as ProcessorTokenCreateRequestProcessorEnum,
    };

    const processorTokenResponse = await plaidClient.processorTokenCreate(request);
    const processorToken = processorTokenResponse.data.processor_token;

    // Create a funding source URL for the account using the Dwolla customer ID, processor token, and bank name
    const dwollaId = user.dwollaCustomerId || user.dwolla_customer_id || '';
    const fundingSourceUrl = await addFundingSource({
      dwollaCustomerId: dwollaId,
      processorToken,
      bankName: accountData.name,
    });
    
    if (!fundingSourceUrl) throw Error;

    // Create a bank account
    const userId = user.$id || user.user_id || '';
    await createBankAccount({
      userId,
      bankId: itemId,
      accountId: accountData.account_id,
      accessToken,
      fundingSourceUrl,
      shareableId: encryptId(accountData.account_id),
    });

    revalidatePath("/");

    return parseStringify({
      publicTokenExchange: "complete",
    });
  } catch (error) {
    console.error("An error occurred while creating exchanging token:", error);
    return null;
  }
}

export const getBanks = async ({ userId }: getBanksProps) => {
  try {
    const supabase = await createAdminClient();

    // First get the user profile
    const { data: userProfile } = await supabase
      .from('users')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!userProfile) {
      console.log('User profile not found');
      return [];
    }

    const { data: banks, error } = await supabase
      .from('banks')
      .select('*')
      .eq('user_id', userProfile.id);

    if (error) {
      console.log('Error fetching banks:', error);
      return [];
    }

    // Transform to match expected format
    const transformedBanks = banks.map(bank => ({
      $id: bank.id,
      accountId: bank.account_id,
      bankId: bank.bank_id,
      accessToken: bank.access_token,
      fundingSourceUrl: bank.funding_source_url,
      userId: bank.user_id,
      shareableId: bank.shareable_id,
    }));

    return parseStringify(transformedBanks);
  } catch (error) {
    console.log(error);
    return [];
  }
}

export const getBank = async ({ documentId }: getBankProps) => {
  try {
    const supabase = await createAdminClient();

    const { data: bank, error } = await supabase
      .from('banks')
      .select('*')
      .eq('id', documentId)
      .single();

    if (error) {
      console.log('Error fetching bank:', error);
      return null;
    }

    // Transform to match expected format
    const transformedBank = {
      $id: bank.id,
      accountId: bank.account_id,
      bankId: bank.bank_id,
      accessToken: bank.access_token,
      fundingSourceUrl: bank.funding_source_url,
      userId: bank.user_id,
      shareableId: bank.shareable_id,
      // Additional fields for account display
      availableBalance: bank.available_balance,
      currentBalance: bank.current_balance,
      institutionName: bank.institution_name,
      accountName: bank.account_name,
      accountType: bank.account_type,
      accountSubtype: bank.account_subtype,
      mask: bank.mask,
    };

    return parseStringify(transformedBank);
  } catch (error) {
    console.log(error);
    return null;
  }
}

export const getBankByAccountId = async ({ accountId }: getBankByAccountIdProps) => {
  try {
    const supabase = await createAdminClient();

    const { data: banks, error } = await supabase
      .from('banks')
      .select('*')
      .eq('account_id', accountId);

    if (error || !banks || banks.length !== 1) {
      return null;
    }

    const bank = banks[0];

    // Transform to match expected format
    const transformedBank = {
      $id: bank.id,
      accountId: bank.account_id,
      bankId: bank.bank_id,
      accessToken: bank.access_token,
      fundingSourceUrl: bank.funding_source_url,
      userId: bank.user_id,
      shareableId: bank.shareable_id,
    };

    return parseStringify(transformedBank);
  } catch (error) {
    console.log(error);
    return null;
  }
}
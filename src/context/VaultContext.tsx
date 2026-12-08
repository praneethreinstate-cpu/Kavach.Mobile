import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";

import {
  PLANS,
  DEFAULT_PLAN,
  type PlanType,
  type PlanConfig,
} from "../constants/plans";

export type PasswordEntry = {
  id: string;
  website: string;
  username: string;
  password: string;
};

export type CardEntry = {
  id: string;
  bankName: string;
  cardHolder: string;
  cardNumber?: string;
  lastFour: string;
  expiry: string;
  cardType: "Debit" | "Credit";
};

export type BankAccountType = "Savings" | "Current" | "Salary" | "Others";

export type BankAccount = {
  id: string;
  bankName: string;
  holderName: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  accountType: BankAccountType;
};

export type ProfileData = {
  name: string;
  username: string;
  email: string;
  mobile: string;
};

export type DocumentCategory =
  | "Identity"
  | "Education"
  | "Financial"
  | "Medical"
  | "Others";

export type VaultDocument = {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  uri: string;
  addedAt: number;
  category?: DocumentCategory;
};

export type RecentlyViewedPassword = {
  id: string;
  website: string;
  username: string;
  viewedAt: number;
};

const defaultProfile: ProfileData = {
  name: "Kavach User",
  username: "admin",
  email: "demo@example.com",
  mobile: "",
};

type VaultContextType = {
  passwords: PasswordEntry[];
  setPasswords: Dispatch<SetStateAction<PasswordEntry[]>>;
  cards: CardEntry[];
  setCards: Dispatch<SetStateAction<CardEntry[]>>;
  bankAccounts: BankAccount[];
  addBankAccount: (account: BankAccount) => void;
  updateBankAccount: (id: string, account: Omit<BankAccount, "id">) => void;
  removeBankAccount: (id: string) => void;
  profile: ProfileData;
  setProfile: Dispatch<SetStateAction<ProfileData>>;
  documents: VaultDocument[];
  addDocument: (document: VaultDocument) => void;
  removeDocument: (id: string) => void;
  recentlyViewed: RecentlyViewedPassword[];
  addRecentlyViewed: (item: Omit<RecentlyViewedPassword, "viewedAt">) => void;
  removeRecentlyViewed: (id: string) => void;
  clearRecentlyViewed: () => void;
  plan: PlanType;
  planConfig: PlanConfig;
  changePlan: (newPlan: PlanType) => boolean;
  canAddPassword: boolean;
  canAddCard: boolean;
  canAccessCards: boolean;
  resetSession: () => void;
};

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [passwords, setPasswordState] = useState<PasswordEntry[]>([]);
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedPassword[]>([]);

  const plan = DEFAULT_PLAN;
  const planConfig = PLANS.Free;
  const canAddPassword = passwords.length < planConfig.passwordLimit;
  const canAddCard = false;
  const canAccessCards = false;

  // Temporary compatibility interfaces until paid screens are removed.
  const cards: CardEntry[] = [];
  const bankAccounts: BankAccount[] = [];
  const documents: VaultDocument[] = [];
  const setCards: Dispatch<SetStateAction<CardEntry[]>> = () => {};
  const addBankAccount: VaultContextType["addBankAccount"] = () => {};
  const updateBankAccount: VaultContextType["updateBankAccount"] = () => {};
  const removeBankAccount: VaultContextType["removeBankAccount"] = () => {};
  const addDocument: VaultContextType["addDocument"] = () => {};
  const removeDocument: VaultContextType["removeDocument"] = () => {};
  const changePlan = (newPlan: PlanType): boolean => newPlan === "Free";

  // Enforce the limit even when a screen calls the setter directly.
  // Email credential convention: the username must be an email address.
  const setPasswords: Dispatch<SetStateAction<PasswordEntry[]>> = (action) => {
    setPasswordState((previous) => {
      const next = typeof action === "function" ? action(previous) : action;
      if (next.length > planConfig.passwordLimit) return previous;
      if (next.some((entry) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.username.trim()))) {
        return previous;
      }
      return next;
    });
  };

  const addRecentlyViewed = (item: Omit<RecentlyViewedPassword, "viewedAt">) => {
    setRecentlyViewed((previous) => [
      {
        id: item.id,
        website: item.website,
        username: item.username,
        viewedAt: Date.now(),
      },
      ...previous.filter((entry) => entry.id !== item.id),
    ].slice(0, 5));
  };

  const removeRecentlyViewed = (id: string) => {
    setRecentlyViewed((previous) => previous.filter((entry) => entry.id !== id));
  };

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
  };

  const resetSession = () => {
    setPasswords([]);
    setProfile(defaultProfile);
    setRecentlyViewed([]);
  };

  return (
    <VaultContext.Provider value={{
      passwords,
      setPasswords,
      cards,
      setCards,
      bankAccounts,
      addBankAccount,
      updateBankAccount,
      removeBankAccount,
      profile,
      setProfile,
      documents,
      addDocument,
      removeDocument,
      recentlyViewed,
      addRecentlyViewed,
      removeRecentlyViewed,
      clearRecentlyViewed,
      plan,
      planConfig,
      changePlan,
      canAddPassword,
      canAddCard,
      canAccessCards,
      resetSession,
    }}>
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error("useVault must be used within VaultProvider");
  }
  return context;
}

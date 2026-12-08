export type PlanType = "Free";

export type PlanConfig = {
  name: PlanType;
  description: string;
  passwordLimit: number;
  cardLimit: number;
  emailOnly: boolean;
  cardsAllowed: boolean;
  color: string;
  features: string[];
};

export const PLANS: Record<PlanType, PlanConfig> = {
  Free: {
    name: "Free",
    description: "For basic personal use",
    passwordLimit: 1,
    cardLimit: 0,
    emailOnly: true,
    cardsAllowed: false,
    color: "#898b80",
    features: [
      "Save 1 email password",
      "Email credentials only",
      "View, edit and delete password",
      "No card storage",
    ],
  },
};

export const DEFAULT_PLAN: PlanType = "Free";
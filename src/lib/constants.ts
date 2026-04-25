import { PartnerId } from "@/lib/types";

export const APP_NAME = "UnityFinance";
export const APP_TAGLINE = "Private shared finance for two.";
export const ALLOWED_USERS: Record<string, PartnerId> = {
  "pouria@unityfinance.app": "pouria",
  "darling@unityfinance.app": "my-darling",
};
export const AUTH_COOKIE = "duo-finance-user";

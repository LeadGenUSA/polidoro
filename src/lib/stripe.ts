import { loadStripe, type Stripe } from '@stripe/stripe-js';
const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN;
export type StripeEnv = 'sandbox' | 'live';
export function getStripeEnvironment(): StripeEnv {
 if(clientToken?.startsWith('pk_test_')) return 'sandbox';
 if(clientToken?.startsWith('pk_live_')) return 'live';
 throw new Error('Payments are not configured for this version. Call 631-361-9500 for membership assistance.');
}
let promise: Promise<Stripe|null> | null = null;
export function getStripe(){getStripeEnvironment();return promise ||= loadStripe(clientToken);}
export function membershipEnvironment(){try{return getStripeEnvironment();}catch{return null;}}

export const MEMBERSHIP_PRICE = { annual: 32500, introductory: 27500, discount: 5000 };
export const LEGACY_AGREEMENT_VERSION = '2026-12-22-rev3';
export const REVIEWED_INSTALLATION_AGREEMENT_VERSION = '2027-new-installation-rev1';
export const REVIEWED_PAID_AGREEMENT_VERSION = '2027-paid-membership-rev1';
export function agreementVersionForEnrollment(verifiedInstallation: boolean) { return verifiedInstallation ? REVIEWED_INSTALLATION_AGREEMENT_VERSION : REVIEWED_PAID_AGREEMENT_VERSION; }
export function isReviewedInstallationAgreement(version: string) { return version === REVIEWED_INSTALLATION_AGREEMENT_VERSION; }
export function isReviewedAgreement(version: string) { return isReviewedInstallationAgreement(version) || version === REVIEWED_PAID_AGREEMENT_VERSION; }
export function firstYearCents(verifiedInstallation: boolean) { return verifiedInstallation ? 0 : MEMBERSHIP_PRICE.introductory; }
export function readyToSign(paymentStatus: string, subscriptionStatus: string | null) {
  return (paymentStatus === 'paid' || paymentStatus === 'no_payment_required') && ['active', 'trialing'].includes(subscriptionStatus || '');
}
export type Signature = { name: string; consent: true; strokes: number[][][] };
export function validSignature(s: Signature) {
  if (!s.name.trim() || s.name.length > 120 || s.consent !== true || !Array.isArray(s.strokes) || s.strokes.length > 100) return false;
  let distance = 0, count = 0;
  for (const stroke of s.strokes) {
    if (!Array.isArray(stroke) || stroke.length > 2000) return false;
    for (let i=0;i<stroke.length;i++) {
      const p=stroke[i]; count++;
      if (p.length !== 2 || !p.every(Number.isFinite) || p[0]<0 || p[0]>600 || p[1]<0 || p[1]>180) return false;
      if (i) distance += Math.hypot(p[0]-stroke[i-1][0],p[1]-stroke[i-1][1]);
    }
  }
  return count >= 5 && count <= 12000 && distance > 15;
}

export function invoicePaymentStatus(paid: boolean, freeInstallation: boolean, amountPaid: number, subscriptionStatus: string | null) {
 return paid ? (freeInstallation && amountPaid === 0 && subscriptionStatus === 'trialing' ? 'no_payment_required' : 'paid') : 'failed';
}

// Private installation invitations must land on the membership page's signup section, not its hero.
export function installationInviteUrl(origin: string, token: string) {
 return `${origin}/navien-care-membership?installation_invite=${token}#enroll`;
}

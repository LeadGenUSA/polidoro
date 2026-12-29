import {describe,it,expect} from 'vitest';
import {firstYearCents,MEMBERSHIP_PRICE,readyToSign,validSignature,invoicePaymentStatus,agreementVersionForEnrollment,isReviewedInstallationAgreement,isReviewedAgreement,LEGACY_AGREEMENT_VERSION,REVIEWED_INSTALLATION_AGREEMENT_VERSION,REVIEWED_PAID_AGREEMENT_VERSION} from '../../supabase/functions/_shared/membership-rules';
describe('membership billing and signing rules',()=>{
 it('uses the reviewed 2027 installation agreement for new verified installations',()=>{expect(agreementVersionForEnrollment(true)).toBe(REVIEWED_INSTALLATION_AGREEMENT_VERSION);expect(isReviewedInstallationAgreement(REVIEWED_INSTALLATION_AGREEMENT_VERSION)).toBe(true);});
 it('uses the matching 2027 paid agreement for new paid enrollments',()=>{expect(agreementVersionForEnrollment(false)).toBe(REVIEWED_PAID_AGREEMENT_VERSION);expect(isReviewedAgreement(REVIEWED_PAID_AGREEMENT_VERSION)).toBe(true);expect(isReviewedInstallationAgreement(REVIEWED_PAID_AGREEMENT_VERSION)).toBe(false);});
 it('preserves the legacy agreement version for existing records',()=>{expect(LEGACY_AGREEMENT_VERSION).toBe('2026-12-22-rev3');expect(isReviewedAgreement(LEGACY_AGREEMENT_VERSION)).toBe(false);});
 it('charges 275 dollars for ordinary first-year enrollment',()=>expect(firstYearCents(false)).toBe(27500));
 it('keeps a free first year for verified new installations',()=>expect(firstYearCents(true)).toBe(0));
 it('renews annually at 325 dollars with a 50 dollar first-year reduction',()=>{expect(MEMBERSHIP_PRICE.annual).toBe(32500);expect(MEMBERSHIP_PRICE.annual-MEMBERSHIP_PRICE.discount).toBe(27500);});
 it('does not allow signing an unpaid checkout',()=>expect(readyToSign('unpaid','active')).toBe(false));
 it('allows paid or verified free-year active enrollment signing',()=>{expect(readyToSign('paid','active')).toBe(true);expect(readyToSign('no_payment_required','trialing')).toBe(true);expect(readyToSign('paid','incomplete')).toBe(false);});
 it('never labels a zero-dollar verified installation invoice as money received',()=>expect(invoicePaymentStatus(true,true,0,'trialing')).toBe('no_payment_required'));
 it('records a failed invoice separately from a successful payment',()=>{expect(invoicePaymentStatus(false,false,27500,'past_due')).toBe('failed');expect(invoicePaymentStatus(true,false,27500,'active')).toBe('paid');});
 it('requires a typed name, consent and an actual drawn signature',()=>{const strokes=[[[10,20],[20,30],[30,20],[40,30],[50,20]]];expect(validSignature({name:'Customer',consent:true,strokes})).toBe(true);expect(validSignature({name:'',consent:true,strokes})).toBe(false);expect(validSignature({name:'Customer',consent:true,strokes:[[[10,10],[10,10],[10,10],[10,10],[10,10]]]})).toBe(false);});
});

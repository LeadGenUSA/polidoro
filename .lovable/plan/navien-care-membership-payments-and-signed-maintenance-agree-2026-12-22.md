# Navien Care membership payments and signed maintenance agreements

## Goal
Connect the membership page to Stripe annual billing, then have customers sign the corrected maintenance agreement on the website. Email signed copies to customers and make them available to authorized staff.

## Confirmed pricing and agreement corrections
- Standard enrollment: $275 for year one, then $325 automatically each year until cancellation.
- New installations: retain the free first year, then $325 annual renewals. Use staff-verified eligibility, not a public checkbox that grants free service.
- Replace the uploaded agreement’s $595 annual price with the applicable first-year amount and $325 annual renewal amount.
- Preserve its maintenance procedures, repairs/parts-extra terms, installation conditions, and maintenance-only scope.
- Keep the new-installation free-year sentence and clarify how it differs from paid enrollment.
- Update renewal wording to disclose automatic annual charging and a clear cancellation method before renewal. Keep the written cancellation option and offer a secure online cancellation path.
- Preserve both signature areas: customer and company representative. Staff countersign in the admin area; never insert a company signature automatically.
- Use the established company name, Big City Plumbing and Heating.
- Provide a corrected unsigned PDF for owner review before using it for customer signatures. Have the owner obtain legal review of renewal, cancellation and electronic-signature wording before live enrollment; do not claim the custom signature flow guarantees legal enforceability.

## Implementation order
### 1. Verify setup and prepare the agreement
Check the existing payment connection, live membership table schema/policies, email delivery support and private document storage before changing them. Inspect existing membership records before linking payment enrollments; do not infer payment from staff-entered records.

Edit the uploaded two-page PDF, preserving its layout and untouched terms. Visually inspect both pages and verify all pricing occurrences. Produce separate paid-enrollment and verified-new-installation wording where needed, so each customer sees an unambiguous first-year amount. Save a downloadable review copy for the owner.

### 2. Enable Stripe and create the annual offer
Run the payment eligibility check and use Lovable Payments with Stripe. Obtain the setup confirmation through its approval form. Start in test mode; live payments require the owner to claim and complete the payment account setup.

Use the post-enablement Stripe guidance to create a $325 annual subscription with a first-year $50 reduction for ordinary enrollment. For verified new installations, configure a free first year followed by $325 annual billing, with the next charge date clearly disclosed. Verify that the discount/free period does not repeat on renewal.

This is human-performed maintenance, not a digital subscription: use eligible tax calculation/collection rather than digital-product full-compliance handling. Confirm the applicable tax classification during setup; show taxes separately where required, rather than quietly changing the advertised base prices.

### 3. Connect enrollment to the membership page
Collect customer contact, service address and equipment details. Show the maintenance agreement for review and disclose first-year price, renewal price/date, automatic renewal and cancellation before opening Stripe checkout. Customers consent to recurring billing before paying.

Replace enrollment-opening-soon messaging only when checkout is ready. Update the membership page, Heating Services teaser, search description and structured offer together so prices and launch status agree. Keep unrelated benefits and app-download messaging unchanged.

Use staff-issued, expiring eligibility invitations for free-installation enrollment. A free enrollment still needs verified subscription setup and clear consent for later billing; do not describe it as a payment received.

### 4. Verify checkout and request the customer signature
After successful payment, send customers to a secure agreement page. Verify the result on the server using Stripe’s verified events and payment state; a return URL alone never proves payment.

Display the customer’s completed maintenance agreement, actual first-year amount and renewal terms. Allow typed name and drawn signature, require explicit electronic-signature consent, and record the agreement version and server timestamp. Save the document before confirming signature completion.

Send an expiring private email link so customers can return if they close the page. Restrict each link to its own enrollment; expired links can be safely renewed. Prevent repeated checkout clicks from creating duplicate subscriptions and repeated signing from replacing an already signed agreement.

### 5. Staff records, countersigning and delivery
Keep manual membership entry independent: adding or editing a staff record never charges anyone or creates a subscription.

Extend the Memberships admin area to show verified subscription/payment state, next billing date, customer-signature state and company-countersignature state. Avoid merging enrollments with older records based only on an email match.

Show paid-but-unsigned and awaiting-company-signature records clearly. Allow an authorized representative to countersign. Email the customer a copy after customer signing and the fully executed copy after countersigning; save both versions privately for staff. Notify staff of completed payment and outstanding signatures. Do not report the agreement as fully executed until both signatures exist.

Keep delivery failures separate from payment and signature success. Store delivery status and retry only failed notifications without charging again or losing the signed record.

Provide a secure Stripe billing-management/cancellation link. Reflect payment failures, renewals and cancellation in staff records from verified Stripe events. Preserve the original signed agreement rather than requesting a new signature automatically every year.

### 6. Test before live enrollment
Exercise ordinary enrollment, verified free-year enrollment, first renewal, cancelled checkout, failed payment, duplicate events/clicks, cancellation and unsigned payment completion.

Test private/expired signature links, empty signatures, repeated signing, customer/representative signatures, PDF generation and failed email delivery. Confirm unauthorized visitors cannot read customer agreements or staff records.

Verify the $275 initial price, $325 renewal and installation free-year rules with small automated tests. Check the signing experience on desktop and phone and inspect generated PDFs visually. Confirm actual customer/staff email receipt during testing before claiming delivery works.

Keep test payments distinct from live. Launch only after agreement approval, successful end-to-end tests and payment account setup.

## Technical details
- Use existing React app structure and Lovable Cloud for enrollment state and private signed documents.
- Add only payment identifiers, enrollment/signature state, immutable agreement versions, secure access-token metadata and delivery tracking required by this flow, after checking the live schema.
- Separate manual staff-entered payment amounts from verified Stripe transactions.
- Use server-side price/eligibility selection, verified webhook signatures, duplicate-event protection and authoritative timestamps.
- Store signed customer documents in private storage, not a public CDN. Use limited-duration authorized access for customer downloads and admin-only access for staff.
- Use existing email delivery support and its formatting rules, extending attachment support only if necessary.
- Follow the Stripe materials returned after enablement for exact checkout, discount, free-period, webhook and billing-management APIs; do not implement against guessed identifiers.

## Approval and launch dependencies
Approval of this plan permits preparing the corrected PDF and implementing the test flow. Stripe setup has its own approval form. Live enrollment waits on the owner’s approval of the corrected agreement and electronic/renewal terms, company countersigning readiness, successful tests, and completion of the payment account setup.

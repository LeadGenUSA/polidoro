import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { createStripeClient } from '../_shared/stripe.ts';
import { db, checked, hash, emailOrigin, expiry, newToken, requireAdmin, enrollmentByToken, reconcileSession, reconcileSubscription, signAgreement, emailSigningLink, emailDocument, queueEmail, sendPending } from '../_shared/membership-service.ts';
import { readyToSign, agreementVersionForEnrollment } from '../_shared/membership-rules.ts';
import { verifyTurnstile } from '../_shared/verify-turnstile.ts';
const bodySchema=z.object({action:z.enum(['checkout','status','sign','portal','cancel-renewal','invite','renew-link','countersign','retry-email','admin-document','setup-test-tax']),environment:z.enum(['sandbox','live']),token:z.string().regex(/^[a-f0-9]{64}$/).optional(),id:z.string().uuid().optional(),origin:z.string().url(),turnstileToken:z.string().max(4096).optional(),inviteToken:z.string().regex(/^[a-f0-9]{64}$/).optional(),customer:z.object({customer_name:z.string().trim().min(1).max(120),email:z.string().trim().email().max(254),phone:z.string().max(50),service_address:z.string().trim().min(1).max(250),equipment_model:z.string().max(120),serial_number:z.string().max(120)}).optional(),signature:z.object({name:z.string().trim().min(1).max(120),consent:z.literal(true),strokes:z.array(z.array(z.tuple([z.number().min(0).max(600),z.number().min(0).max(180)])).max(2000)).max(100)}).optional()});
function allowedOrigin(origin:string){const u=new URL(origin);if(u.origin!==origin)throw new Error('Invalid return address');if(u.hostname==='localhost'&&u.port==='8080')return origin;if(['polidoro.lovable.app','bigcityplumbing.com','www.bigcityplumbing.com'].includes(u.hostname))return origin;if(u.hostname==='id-preview--38c3ccb5-f038-41b6-b81f-021ebe70c585.lovable.app')return origin;throw new Error('Invalid return address');}
async function result(body:any){
 const docs=checked(await db().from('membership_agreement_documents').select('stage,storage_path').eq('enrollment_id',body.id));
 const documents=[];for(const doc of docs){const link=checked(await db().storage.from('membership-agreements').createSignedUrl(doc.storage_path,300,{download:`maintenance-agreement-${doc.stage}.pdf`}));documents.push({stage:doc.stage,url:link.signedUrl});}
 return {customer_name:body.customer_name,email:body.email,service_address:body.service_address,payment_status:body.payment_status,subscription_status:body.subscription_status,installation_free_year:body.installation_free_year,renewal_at:body.renewal_at,cancel_at_period_end:body.cancel_at_period_end,customer_signed_at:body.customer_signed_at,representative_signed_at:body.representative_signed_at,agreement_version:body.agreement_version,documents,ready_to_sign:readyToSign(body.payment_status,body.subscription_status)};
}
Deno.serve(async req=>{
 const reply=(data:any,status=200)=>new Response(JSON.stringify(data),{status,headers:{...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store'}});
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 try{
  const input=bodySchema.parse(await req.json());const env=input.environment;const origin=allowedOrigin(input.origin);
  // Live enrollment deliberately remains closed until the owner approves the agreement and completes launch checks.
  if(env==='live')throw new Error('Live membership enrollment is not open yet. Call 631-361-9500.');
  const adminActions=['invite','renew-link','countersign','retry-email','admin-document','setup-test-tax'];
  const admin=adminActions.includes(input.action)?await requireAdmin(req):null;
  if(input.action==='setup-test-tax'){
   const settings=await createStripeClient(env).tax.settings.update({head_office:{address:{line1:'2639 Middle Country Rd',city:'Centereach',state:'NY',postal_code:'11720',country:'US'}},defaults:{tax_code:'txcd_20080007',tax_behavior:'exclusive'}});return reply({status:settings.status});
  }
  if(input.action==='invite'){
   if(!input.customer)throw new Error('Customer details required');const token=newToken();const c=input.customer;
   checked(await db().from('membership_installation_invites').insert({token_hash:await hash(token),email:c.email.toLowerCase(),service_address:c.service_address,environment:env,expires_at:expiry(),created_by:admin!.id}));
   return reply({url:`${origin}/navien-care-membership?installation_invite=${token}`});
  }
  if(input.action==='checkout'){
   if(!input.customer||!input.token)throw new Error('Customer details required');
   const c=input.customer;let row=checked(await db().from('membership_enrollments').select('*').eq('access_token_hash',await hash(input.token)).eq('environment',env).maybeSingle());
   if(!row){
    let verified=false;let invite:any=null;
    if(input.inviteToken){invite=checked(await db().from('membership_installation_invites').select('*').eq('token_hash',await hash(input.inviteToken)).eq('environment',env).maybeSingle());if(!invite||Date.parse(invite.expires_at)<Date.now()||invite.enrollment_id||invite.email!==c.email.toLowerCase()||invite.service_address!==c.service_address)throw new Error('Installation invitation is invalid, already used, or does not match the customer email and address.');verified=true;}
    let isAdmin=false;try{await requireAdmin(req);isAdmin=true;}catch{}
    if(!isAdmin&&!await verifyTurnstile(input.turnstileToken))throw new Error('Please complete bot verification before enrollment.');
    row=checked(await db().from('membership_enrollments').insert({...c,email:c.email.toLowerCase(),environment:env,installation_free_year:verified,agreement_version:agreementVersionForEnrollment(verified),access_token_hash:await hash(input.token),access_expires_at:expiry()}).select('*').single());
    if(invite){const claimed=checked(await db().from('membership_installation_invites').update({enrollment_id:row.id}).eq('id',invite.id).is('enrollment_id',null).select('id').maybeSingle());if(!claimed){checked(await db().from('membership_enrollments').update({installation_free_year:false}).eq('id',row.id));throw new Error('Installation invitation has already been used.');}}
   }
   if(Date.parse(row.access_expires_at)<Date.now())throw new Error('Enrollment link expired. Contact our office.');
   console.log('membership checkout: resolving existing session and annual price');
   const stripe=createStripeClient(env);
   if(row.stripe_session_id){const session=await stripe.checkout.sessions.retrieve(row.stripe_session_id);if(session.status!=='open')return reply({continueUrl:`${origin}/membership-agreement?token=${input.token}&env=${env}`});return reply({clientSecret:session.client_secret});}
   const prices=await stripe.prices.list({lookup_keys:['navien_care_annual'],active:true});const price=prices.data[0];if(!price||price.unit_amount!==32500||price.recurring?.interval!=='year')throw new Error('Annual membership price is not configured');
   console.log('membership checkout: annual price resolved');
   let coupon; if(!row.installation_free_year){try{coupon=await stripe.coupons.retrieve('navien_first_year_50');}catch{coupon=await stripe.coupons.create({id:'navien_first_year_50',amount_off:5000,currency:'usd',duration:'once',name:'First-year membership savings'},{idempotencyKey:'navien_first_year_50'});}if(coupon.amount_off!==5000||coupon.duration!=='once')throw new Error('Introductory savings are not configured');}
   // Anonymous enrollment gets a separate Customer; never find customer billing by an unverified email.
   console.log('membership checkout: creating customer');
   const customer=await stripe.customers.create({name:row.customer_name,email:row.email,metadata:{enrollmentId:row.id}},{idempotencyKey:`membership-customer-${row.id}`});
   const subscriptionData:any={metadata:{enrollmentId:row.id}};
   if(row.installation_free_year){const next=new Date();next.setUTCFullYear(next.getUTCFullYear()+1);subscriptionData.trial_end=Math.floor(next.getTime()/1000);}
   console.log('membership checkout: creating embedded session');
   const session=await stripe.checkout.sessions.create({customer:customer.id,line_items:[{price:price.id,quantity:1}],mode:'subscription',ui_mode:'embedded_page',return_url:`${origin}/membership-agreement?token=${input.token}&env=${env}&session_id={CHECKOUT_SESSION_ID}`,metadata:{enrollmentId:row.id},subscription_data:subscriptionData,...(coupon?{discounts:[{coupon:coupon.id}]}:{}),payment_method_collection:'always',adaptive_pricing:{enabled:false},automatic_tax:{enabled:true},customer_update:{address:'auto'},billing_address_collection:'required'},{idempotencyKey:`membership-checkout-${row.id}`});
   checked(await db().from('membership_enrollments').update({stripe_session_id:session.id,stripe_customer_id:customer.id,checkout_ready:true}).eq('id',row.id));await emailSigningLink(row,input.token,origin,'signing-link',true);return reply({clientSecret:session.client_secret});
  }
  let row:any;
  if(admin){if(!input.id)throw new Error('Membership required');row=checked(await db().from('membership_enrollments').select('*').eq('id',input.id).eq('environment',env).single());}
  else{if(!input.token)throw new Error('Private link required');row=await enrollmentByToken(input.token,env);}
  if(input.action==='renew-link'){
   const token=newToken();checked(await db().from('membership_enrollments').update({access_token_hash:await hash(token),access_expires_at:expiry()}).eq('id',row.id));await emailSigningLink(row,token,origin,`renew-link-${crypto.randomUUID()}`);return reply({url:`${origin}/membership-agreement?token=${token}&env=${env}`});
  }
  if(input.action==='retry-email'){await sendPending(row);return reply({success:true});}
  if(input.action==='admin-document')return reply(await result(row));
  if(row.stripe_session_id){await reconcileSession(row.stripe_session_id,env);row=checked(await db().from('membership_enrollments').select('*').eq('id',row.id).single());}
  if(input.action==='status'){
   if(readyToSign(row.payment_status,row.subscription_status)&&input.token){await emailSigningLink(row,input.token,origin);for(const recipient of ['mike@bigcityplumbing.com','diane@bigcityplumbing.com','info@bigcityplumbing.com'])await queueEmail(row,'enrolled-staff',recipient,`<p>A Navien membership enrollment is confirmed. Review payment and signature status in <a href="${emailOrigin(origin)}/admin">Memberships</a>.</p>`);await sendPending(row);}
   return reply(await result(row));
  }
  if(input.action==='cancel-renewal'){
   if(!row.stripe_subscription_id)throw new Error('No confirmed subscription found');await createStripeClient(env).subscriptions.update(row.stripe_subscription_id,{cancel_at_period_end:true});await reconcileSubscription(row.stripe_subscription_id,env);return reply(await result(checked(await db().from('membership_enrollments').select('*').eq('id',row.id).single())));
  }
  if(input.action==='portal'){
   if(!row.stripe_customer_id||!row.stripe_subscription_id)throw new Error('No confirmed subscription found');const stripe=createStripeClient(env);
   // Explicit configuration offers cancellation at period end, payment method updates and invoice history only.
   const configs=await stripe.billingPortal.configurations.list({active:true,limit:100});let config=configs.data.find(x=>x.metadata?.membership==='navien');
   if(!config)config=await stripe.billingPortal.configurations.create({metadata:{membership:'navien'},business_profile:{headline:'Manage your Navien Care membership'},features:{customer_update:{enabled:false},invoice_history:{enabled:true},payment_method_update:{enabled:true},subscription_cancel:{enabled:true,mode:'at_period_end'},subscription_update:{enabled:false}}});
   const portal=await stripe.billingPortal.sessions.create({customer:row.stripe_customer_id,configuration:config.id,return_url:`${origin}/membership-agreement?token=${input.token}&env=${env}`});return reply({url:portal.url});
  }
  if(input.action==='sign'||input.action==='countersign'){
   if(!input.signature)throw new Error('Signature required');if(!row.customer_signed_at&&!readyToSign(row.payment_status,row.subscription_status))throw new Error('Confirmed payment or verified free-year enrollment is required before signing.');
   const saved=await signAgreement(row,input.signature,admin?.id);await emailDocument(saved.row,admin?'executed':'customer',input.token,origin);return reply(await result(saved.row));
  }
  return reply({error:'Unknown action'},400);
 }catch(e){const validation=e instanceof z.ZodError;return reply({error:validation?'Please check the membership details.':e instanceof Error?e.message:'Unable to complete membership request'},validation?400:403);}
});

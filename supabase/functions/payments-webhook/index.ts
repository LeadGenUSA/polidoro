import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { verifyWebhook,createStripeClient } from '../_shared/stripe.ts';
import {invoicePaymentStatus} from '../_shared/membership-rules.ts';
import {db,checked,reconcileSession,reconcileSubscription,queueEmail,sendPending} from '../_shared/membership-service.ts';
Deno.serve(async req=>{
 const reply=(data:any,status=200)=>new Response(JSON.stringify(data),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 const env=new URL(req.url).searchParams.get('env');if(env!=='sandbox'&&env!=='live')return reply({error:'Invalid environment'},400);
 let event;try{event=await verifyWebhook(req,env);}catch{return reply({error:'Invalid signature'},400);}
 try{
  const object=event.data.object;
  if(event.type.startsWith('checkout.session.'))await reconcileSession(object.id,env);
  if(event.type.startsWith('customer.subscription.'))await reconcileSubscription(object.id,env);
  if(['invoice.paid','invoice.payment_failed'].includes(event.type)){
   const sub=object.parent?.subscription_details?.subscription || object.subscription;
   if(sub){await reconcileSubscription(typeof sub==='string'?sub:sub.id,env);const row=checked(await db().from('membership_enrollments').select('*').eq('stripe_subscription_id',typeof sub==='string'?sub:sub.id).eq('environment',env).maybeSingle());
    if(row){checked(await db().from('membership_enrollments').update({payment_status:invoicePaymentStatus(event.type==='invoice.paid',row.installation_free_year,object.amount_paid,row.subscription_status)}).eq('id',row.id).eq('environment',env));}
   }
  }
  if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded'){
   const row=checked(await db().from('membership_enrollments').select('*').eq('stripe_session_id',object.id).eq('environment',env).maybeSingle());
   if(row&&['paid','no_payment_required'].includes(row.payment_status)){
    await queueEmail(row,'enrolled-customer',row.email,'<p>Your Navien membership enrollment is confirmed. Please return to the agreement page to sign. If you closed the page, call 631-361-9500 and our office will send a fresh private signing link.</p>');
    for(const recipient of ['mike@bigcityplumbing.com','diane@bigcityplumbing.com','info@bigcityplumbing.com'])await queueEmail(row,'enrolled-staff',recipient,'<p>A Navien membership enrollment is confirmed. Check Memberships for payment and signature status; send a private signing link if needed.</p>');await sendPending(row);
   }
  }
  return reply({received:true});
 }catch{return reply({error:'Unable to reconcile membership event'},500);}
});

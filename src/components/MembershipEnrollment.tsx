import { useEffect, useState } from 'react';
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from '@stripe/react-stripe-js';
import { useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { getStripe, membershipEnvironment } from '@/lib/stripe';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AgreementPreview } from './AgreementPreview';
import TurnstileWidget from './TurnstileWidget';
import paid from '../../supabase/functions/_shared/maintenance-paid-2027.pdf.asset.json';
import reviewedInstallation from '../../supabase/functions/_shared/maintenance-installation-2027.pdf.asset.json';
export function MembershipEnrollment(){
 const [params]=useSearchParams();const invite=params.get('installation_invite');const {isAdmin}=useAuth();const environment=membershipEnvironment();
 const [customer,setCustomer]=useState({customer_name:'',email:'',phone:'',service_address:'',equipment_model:'',serial_number:''});
 const [token]=useState(()=>Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join(''));
 const [consent,setConsent]=useState(false);const [bot,setBot]=useState('');const [review,setReview]=useState(false);const [clientSecret,setClientSecret]=useState('');
 const checkout=useMutation({mutationFn:async()=>{const {data,error}=await supabase.functions.invoke('membership-payments',{body:{action:'checkout',environment,token,customer,inviteToken:invite||undefined,turnstileToken:bot,origin:window.location.origin}});if(error||data?.error){ const message=data?.error || (error && 'context' in error ? await (error.context as Response).clone().json().then(d=>d.error).catch(()=>null) : null); throw new Error(message||'Enrollment could not start. Please check bot verification and try again.'); }if(data.continueUrl){window.location.assign(data.continueUrl);return;}setClientSecret(data.clientSecret);},onError:()=>setBot('')});
 // Private installation invitations land on the membership page; jump straight to the signup form.
 useEffect(()=>{
  if(!invite)return;
  const target=document.getElementById('enroll');
  if(!target)return;
  const id=window.setTimeout(()=>target.scrollIntoView({behavior:'smooth',block:'start'}),150);
  return()=>window.clearTimeout(id);
 },[invite]);
 if(!environment)return null;
 return <section id="enroll" className="py-16 bg-background scroll-mt-28"><div className="container max-w-3xl mx-auto px-4"><h2 className="text-3xl font-bold text-primary mb-3">Start your Navien Care membership</h2><p className="text-muted-foreground mb-6">{invite?'Staff-issued new-installation invitation: eligibility is verified before the free first year is applied.':'$275 for your first year, then $325 automatically every year until you cancel.'} Applicable tax is shown separately. After checkout, sign your maintenance agreement here.</p>
 <div data-testid="enroll-plan" className="mb-6 rounded-xl border-2 border-secondary bg-secondary/10 p-4"><p className="font-bold text-primary">{invite?'Plan: New installation — first year free, then $325 per year':'Plan: Paid membership — $275 first year, then $325 per year'}</p>{invite&&<p className="text-sm mt-1">You opened a new-installation invitation link. <a className="text-primary underline" href="/navien-care-membership#enroll">Switch to the regular paid membership</a></p>}</div>
 {clientSecret?<div className="rounded-xl border p-2"><EmbeddedCheckoutProvider stripe={getStripe()} options={{clientSecret}}><EmbeddedCheckout/></EmbeddedCheckoutProvider></div>:<form onSubmit={e=>{e.preventDefault();checkout.mutate();}} className="rounded-xl border bg-card p-6 space-y-5"><div className="grid sm:grid-cols-2 gap-4">{Object.entries({customer_name:'Customer name',email:'Email',phone:'Phone',service_address:'Service address',equipment_model:'Equipment model',serial_number:'Serial number'}).map(([key,label])=><div key={key}><Label htmlFor={`enroll-${key}`}>{label}{['customer_name','email','service_address'].includes(key)?' *':''}</Label><Input id={`enroll-${key}`} required={['customer_name','email','service_address'].includes(key)} type={key==='email'?'email':'text'} maxLength={key==='service_address'?250:120} value={customer[key as keyof typeof customer]} onChange={e=>setCustomer({...customer,[key]:e.target.value})}/></div>)}</div>
 <Button type="button" variant="outline" onClick={()=>setReview(!review)}>{review?'Hide maintenance agreement':'Review maintenance agreement'}</Button>{review&&<AgreementPreview url={invite?reviewedInstallation.url:paid.url}/>}
 <label className="flex gap-3 items-start text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1" required/><span>I have reviewed the maintenance agreement and authorize annual automatic billing. {invite?'If my installation is verified, the first year is free and the next charge is $325 plus applicable tax one year later.':'The first year is $275 plus applicable tax; renewals are $325 plus applicable tax each year.'} I can cancel before renewal through the private billing link or in writing to Big City Plumbing and Heating. Repairs and replacement parts are additional.</span></label>
 {isAdmin?<p className="text-sm text-muted-foreground">Signed-in staff may enroll without the public bot check.</p>:<TurnstileWidget onVerify={setBot} onExpire={()=>setBot('')} onError={()=>setBot('')}/>}
 {checkout.error&&<p role="alert" className="text-destructive">{checkout.error.message}</p>}<Button type="submit" variant="secondary" size="lg" disabled={!consent||(!isAdmin&&!bot)||checkout.isPending}>{checkout.isPending?'Preparing checkout…':'Continue to secure checkout'}</Button>{!checkout.isPending&&(!consent||(!isAdmin&&!bot))&&<p role="note" className="text-sm font-medium text-foreground">{!consent?'To continue, tick the box above confirming you reviewed the agreement and authorize annual billing.':'To continue, complete the bot check above. If it will not load, sign in as staff or refresh the page.'}</p>}<p className="text-xs text-muted-foreground">Secure checkout. Need help? Call 631-361-9500.</p><p className="text-xs text-muted-foreground">Service procedures vary by system model and condition; repairs and replacement parts are additional. Member discounts on eligible repairs and services are quoted with estimates; there is no fixed repair price list. Introductory pricing applies to the first year; annual renewals are $325 until cancellation. New installations receive their first year free after staff verification.</p></form>}</div></section>;
}

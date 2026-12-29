import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery,useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import SEO from '@/components/SEO';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SignaturePad } from '@/components/SignaturePad';
import { AgreementPreview } from '@/components/AgreementPreview';
import { PaymentTestModeBanner } from '@/components/PaymentTestModeBanner';
import paid from '../../supabase/functions/_shared/maintenance-paid.pdf.asset.json';
import installation from '../../supabase/functions/_shared/maintenance-installation.pdf.asset.json';
import reviewedInstallation from '../../supabase/functions/_shared/maintenance-installation-2027.pdf.asset.json';
import reviewedPaid from '../../supabase/functions/_shared/maintenance-paid-2027.pdf.asset.json';
import { isReviewedInstallationAgreement, REVIEWED_PAID_AGREEMENT_VERSION } from '../../supabase/functions/_shared/membership-rules';
export default function MembershipAgreement(){
 const [params]=useSearchParams();const token=params.get('token');const environment=params.get('env');const valid=!!token&&/^[a-f0-9]{64}$/.test(token)&&['sandbox','live'].includes(environment||'');
 const [name,setName]=useState('');const [consent,setConsent]=useState(false);const [strokes,setStrokes]=useState<number[][][]>([]);
 async function call(action:string,extra:Record<string,unknown>={}){const {data,error}=await supabase.functions.invoke('membership-payments',{body:{action,token,environment,origin:window.location.origin,...extra}});if(error||data?.error){const message=data?.error || (error && 'context' in error ? await (error.context as Response).clone().json().then(d=>d.error).catch(()=>null) : null);throw new Error(message||'Unable to access this agreement. Contact our office for help.');}return data;}
 const query=useQuery({queryKey:['membership-agreement',token,environment],enabled:valid,queryFn:()=>call('status'),retry:false});
 const sign=useMutation({mutationFn:()=>call('sign',{signature:{name,consent,strokes}}),onSuccess:data=>{query.refetch();setStrokes([]);}});
 const portal=useMutation({mutationFn:()=>call('portal'),onSuccess:data=>{window.open(data.url,'_blank','noopener,noreferrer');}});
 const cancel=useMutation({mutationFn:()=>call('cancel-renewal'),onSuccess:()=>query.refetch()});
 const [confirmCancel,setConfirmCancel]=useState(false);
 const row=query.data;
 return <><SEO title="Sign your maintenance agreement | Big City Plumbing and Heating" noIndex/><Navbar/><main className="pt-28 pb-16 container mx-auto px-4 max-w-3xl"><PaymentTestModeBanner/><h1 className="text-3xl font-bold text-primary mt-8 mb-4">Your maintenance agreement</h1>
 {!valid?<p role="alert">A valid private agreement link is required. Call 631-361-9500 for help.</p>:query.isLoading?<p role="status">Verifying your enrollment…</p>:query.error?<div role="alert"><p>{query.error.message}</p><Button onClick={()=>query.refetch()} variant="outline">Try again</Button></div>:row&&<div className="space-y-6"><div className="rounded-xl border bg-card p-5"><h2 className="font-bold text-xl">{row.customer_name}</h2><p>{row.service_address}</p><p className="mt-3">First year: {row.installation_free_year?'Free — verified new installation':'$275 plus applicable tax'}. Renewal: $325 plus applicable tax annually.</p><p>Next billing date: {row.renewal_at?new Date(row.renewal_at).toLocaleDateString():'Awaiting confirmation'}</p><p>Payment: {(row.payment_status==='no_payment_required'||(row.installation_free_year&&row.subscription_status==='trialing'))?'No payment required — verified free year':row.payment_status}. Subscription: {row.subscription_status||'pending'}.</p>{row.cancel_at_period_end&&<p>Cancellation scheduled at the end of the current period.</p>}</div>
 {!row.ready_to_sign&&!row.customer_signed_at?<div><p>Payment is not yet confirmed. Signing opens after successful payment or verified free-year enrollment.</p><Button variant="outline" onClick={()=>query.refetch()}>Check payment again</Button></div>:<>
 <AgreementPreview url={row.documents.find((d:any)=>d.stage==='executed')?.url||row.documents.find((d:any)=>d.stage==='customer')?.url||(row.installation_free_year?(isReviewedInstallationAgreement(row.agreement_version)?reviewedInstallation.url:installation.url):(row.agreement_version===REVIEWED_PAID_AGREEMENT_VERSION?reviewedPaid.url:paid.url))}/>
 {row.customer_signed_at?<div className="rounded-xl border bg-card p-5"><h2 className="text-xl font-bold">{row.representative_signed_at?'Agreement fully signed':'Your signature is saved'}</h2><p>{row.representative_signed_at?'Both you and our company representative have signed.':'Our company representative still needs to countersign. Your customer-signed copy is available above.'}</p><p className="text-sm text-muted-foreground">Signed {new Date(row.customer_signed_at).toLocaleString()}. Email delivery is tracked separately by our office.</p></div>:<form className="rounded-xl border p-6 space-y-5" onSubmit={e=>{e.preventDefault();sign.mutate();}}><h2 className="text-xl font-bold">Sign your maintenance agreement</h2><Label htmlFor="sign-name">Type your full name</Label><Input id="sign-name" value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/><SignaturePad value={strokes} onChange={setStrokes}/><label className="flex gap-3 items-start text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/><span>I have read and accept this maintenance agreement and its annual renewal terms. I consent to signing electronically using my typed name and drawn signature and receiving an electronic copy.</span></label>{sign.error&&<p role="alert" className="text-destructive">{sign.error.message}</p>}<Button disabled={!consent||!name.trim()||!strokes.length||sign.isPending} type="submit" variant="secondary">{sign.isPending?'Saving signature…':'Sign agreement'}</Button></form>}
 <div className="rounded-xl border p-4 space-y-3"><h2 className="font-bold">Annual renewal</h2><p className="text-sm">Cancel before the next billing date to stop future charges. Your current paid or free installation year remains unchanged.</p>{!row.cancel_at_period_end&&<Button variant="outline" onClick={()=>setConfirmCancel(true)}>Cancel automatic renewal</Button>}{confirmCancel&&!row.cancel_at_period_end&&<div><p>Confirm cancellation of future annual renewals?</p><Button variant="destructive" onClick={()=>cancel.mutate()} disabled={cancel.isPending}>Confirm cancellation</Button></div>}{cancel.error&&<p role="alert">{cancel.error.message}</p>}</div>
 <Button variant="outline" onClick={()=>portal.mutate()} disabled={portal.isPending}>Manage billing or cancel renewal</Button>{portal.data?.url&&<a href={portal.data.url} target="_blank" rel="noopener noreferrer" className="block text-primary underline">Open secure billing page</a>}{portal.error&&<p role="alert">{portal.error.message}</p>}</>}
 <p className="text-sm">Need assistance or a fresh link? Call <a href="tel:6313619500" className="underline">631-361-9500</a>.</p></div>}
 </main><Footer/></>;
}

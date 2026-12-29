import { createClient } from 'npm:@supabase/supabase-js@2';
import { PDFDocument, StandardFonts, rgb } from 'npm:pdf-lib@1.17.1';
import { createStripeClient, type StripeEnv } from './stripe.ts';
import { validSignature, type Signature, isReviewedInstallationAgreement, isReviewedAgreement, REVIEWED_PAID_AGREEMENT_VERSION } from './membership-rules.ts';
import paidTemplate from './maintenance-paid.pdf.asset.json' with { type: 'json' };
import installationTemplate from './maintenance-installation.pdf.asset.json' with { type: 'json' };
import reviewedInstallationTemplate from './maintenance-installation-2027.pdf.asset.json' with { type: 'json' };
import reviewedPaidTemplate from './maintenance-paid-2027.pdf.asset.json' with { type: 'json' };
export function db() { return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!); }
export function checked<T extends { error: any; data: any }>(r: T): T['data'] { if (r.error) throw new Error('Unable to save membership information'); return r.data; }
export async function hash(value: string | Uint8Array) { const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : value; return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join(''); }
export function newToken() { return Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join(''); }
export function emailOrigin(origin: string) { return origin === 'http://localhost:8080' ? 'https://id-preview--38c3ccb5-f038-41b6-b81f-021ebe70c585.lovable.app' : origin; }
export const expiry = () => new Date(Date.now()+30*86400000).toISOString();
export async function requireAdmin(req: Request) {
 const token=req.headers.get('Authorization')?.replace(/^Bearer /,''); if (!token) throw new Error('Administrator sign-in required');
 const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:`Bearer ${token}`}}});
 const {data:{user},error}=await client.auth.getUser(token); if(error||!user) throw new Error('Administrator sign-in required');
 const {data:admin,error:roleError}=await client.rpc('has_role',{_user_id:user.id,_role:'admin'}); if(roleError||!admin) throw new Error('Administrator permission required'); return user;
}
export async function enrollmentByToken(token: string, env: StripeEnv) {
 const row=checked(await db().from('membership_enrollments').select('*').eq('environment',env).eq('access_token_hash',await hash(token)).maybeSingle());
 if(!row || Date.parse(row.access_expires_at)<Date.now()) throw new Error('This private link is invalid or expired. Contact our office for a new link.'); return row;
}
export async function reconcileSubscription(subscriptionId: string, env: StripeEnv) {
 const stripe=createStripeClient(env); const sub=await stripe.subscriptions.retrieve(subscriptionId);
 const item=sub.items.data[0]; const next=item?.current_period_end;
 checked(await db().from('membership_enrollments').update({subscription_status:sub.status,stripe_customer_id:typeof sub.customer==='string'?sub.customer:sub.customer.id,renewal_at:next?new Date(next*1000).toISOString():null,cancel_at_period_end:sub.cancel_at_period_end,updated_at:new Date().toISOString()}).eq('environment',env).eq('id',sub.metadata.enrollmentId || '00000000-0000-0000-0000-000000000000'));
 return sub;
}
export async function reconcileSession(sessionId: string, env: StripeEnv) {
 const stripe=createStripeClient(env); const session=await stripe.checkout.sessions.retrieve(sessionId);
 if(!session.metadata?.enrollmentId) return;
 const subId=typeof session.subscription==='string'?session.subscription:session.subscription?.id;
 const row=checked(await db().from('membership_enrollments').select('id,stripe_session_id,payment_status').eq('id',session.metadata.enrollmentId).eq('environment',env).maybeSingle());
 if(!row || (row.stripe_session_id && row.stripe_session_id!==session.id)) return;
 checked(await db().from('membership_enrollments').update({stripe_session_id:session.id,stripe_subscription_id:subId,payment_status:row.payment_status==='pending' && session.status==='complete'?session.payment_status:row.payment_status,updated_at:new Date().toISOString()}).eq('id',row.id).eq('environment',env));
 if(subId) await reconcileSubscription(subId,env);
}
const ascii=(s:string)=>s.normalize('NFKD').replace(/[^\x20-\x7E\n]/g,'');
const escape=(s:string)=>ascii(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export async function renderAgreement(row: any, stage: string) {
 const reviewedInstallation=isReviewedInstallationAgreement(row.agreement_version);
 const reviewed=isReviewedAgreement(row.agreement_version);
 const pointer=reviewedInstallation?reviewedInstallationTemplate:row.agreement_version===REVIEWED_PAID_AGREEMENT_VERSION?reviewedPaidTemplate:row.installation_free_year?installationTemplate:paidTemplate;
 const response=await fetch(`https://polidoro.lovable.app${pointer.url}`); if(!response.ok) throw new Error('Agreement template could not load');
 const pdf=await PDFDocument.load(await response.arrayBuffer()); const font=await pdf.embedFont(StandardFonts.Helvetica);
 const write=(page:any,text:string,x:number,y:number,width:number,size=9)=>{const value=ascii(text||'');while(font.widthOfTextAtSize(value,size)>width&&size>6)size-=.25;page.drawText(value,{x,y,size,font,color:reviewed?rgb(.06,.09,.16):rgb(0,0,0)});};
 const drawSignature=(page:any,signature:Signature|undefined,x:number,y:number,width:number,height:number)=>{
  if(!signature)return;
  for(const stroke of signature.strokes)for(let i=1;i<stroke.length;i++)page.drawLine({start:{x:x+stroke[i-1][0]/600*width,y:y+height-stroke[i-1][1]/180*height},end:{x:x+stroke[i][0]/600*width,y:y+height-stroke[i][1]/180*height},thickness:1.1,color:rgb(.06,.09,.16)});
 };
 const shortDate=(value:string|null)=>value?new Date(value).toISOString().slice(0,10):'';
 if(reviewed){
  const paper=pdf.getPage(1);
  write(paper,row.customer_name,128,324,96);write(paper,row.service_address,302,324,100);
  write(paper,[row.equipment_model,row.serial_number].filter(Boolean).join(' / '),138,303,88);write(paper,shortDate(row.created_at),306,303,86);
  if(row.customer_signature){
   drawSignature(paper,row.customer_signature,139,282,140,14);write(paper,shortDate(row.customer_signed_at),323,283,70);
   drawSignature(paper,row.customer_signature,139,211,140,14);write(paper,shortDate(row.customer_signed_at),323,212,70);
  }
  if(stage==='executed'&&row.representative_signature){
   write(paper,row.representative_signature.name,145,171,140);write(paper,shortDate(row.representative_signed_at),324,171,70);
   drawSignature(paper,row.representative_signature,159,148,220,14);
  }
  paper.drawText('Electronic signatures and timestamps are recorded on the following page.',{x:54,y:73,size:7,font,color:rgb(.06,.09,.16)});
 }else{
  const p=pdf.getPage(0);
  write(p,row.customer_name,155,582,320,10);write(p,row.service_address,120,552,355,10);write(p,row.phone,110,522,80,10);write(p,row.email,345,522,150,10);write(p,row.equipment_model,110,492,90,10);write(p,row.serial_number,350,492,130,10);
  // An audit page keeps electronic evidence away from the original paper signature areas.
  pdf.getPage(1).drawText('See electronic signature record on the following page.',{x:72,y:130,size:8,font});
 }
 const audit=pdf.addPage([612,792]); let y=750;
 const line=(text:string,size=11)=>{audit.drawText(ascii(text),{x:48,y,size,font});y-=22;};
 line('Maintenance Agreement - Electronic Signature Record',16);line(`Agreement version: ${row.agreement_version}`);line(`Enrollment: ${row.id}`);line(`Environment: ${row.environment==='sandbox'?'TEST - no real payment':'Live'}`);line(`First year: ${row.installation_free_year?'Free (verified new installation)':'$275.00'}`);line('Annual renewal: $325.00 plus applicable tax until cancellation.');line(`Next billing date: ${row.renewal_at?new Date(row.renewal_at).toISOString().slice(0,10):'Pending confirmation'}`);
 for(const [label,sig,date] of [['Customer',row.customer_signature,row.customer_signed_at],['Company representative',stage==='executed'?row.representative_signature:null,row.representative_signed_at]] as any[]) {
  line(label,13);
  if(!sig){line('Awaiting signature');y-=30;continue;}
  line(`Typed name: ${sig.name}`);line(`Signed at (UTC): ${date}`);line(label==='Customer'&&reviewed?'Consented to electronic signing, this agreement and automatic annual renewal.':'Consented to electronic signature and this agreement.');
  const start=y; for(const stroke of sig.strokes) for(let i=1;i<stroke.length;i++) audit.drawLine({start:{x:48+stroke[i-1][0]*.65,y:start-stroke[i-1][1]*.65},end:{x:48+stroke[i][0]*.65,y:start-stroke[i][1]*.65},thickness:1.1,color:rgb(.06,.09,.16)}); y-=145;
 }
 line(stage==='executed'?'Both parties have signed.':'Customer signed; company countersignature is pending.');
 return pdf.save();
}
export async function saveDocument(row: any, stage: string) {
 const existing=checked(await db().from('membership_agreement_documents').select('*').eq('enrollment_id',row.id).eq('stage',stage).maybeSingle()); if(existing)return existing;
 const bytes=await renderAgreement(row,stage); const digest=await hash(bytes); const path=`${row.environment}/${row.id}/${stage}-${digest}.pdf`;
 checked(await db().storage.from('membership-agreements').upload(path,bytes,{contentType:'application/pdf',upsert:false}));
 return checked(await db().from('membership_agreement_documents').upsert({enrollment_id:row.id,stage,storage_path:path,sha256:digest},{onConflict:'enrollment_id,stage',ignoreDuplicates:true}).select('*').single());
}
export async function signAgreement(row: any, signature: Signature, representativeUserId?: string) {
 if(!validSignature(signature))throw new Error('Please type your name, draw your signature and accept electronic signing.');
 const isRep=!!representativeUserId; if(isRep&&!row.customer_signed_at)throw new Error('Customer signature is required first');
 const date=new Date().toISOString(); const col=isRep?'representative_signed_at':'customer_signed_at';
 const payload=isRep?{representative_signature:signature,representative_signed_at:date,representative_user_id:representativeUserId}:{customer_signature:signature,customer_signed_at:date};
 // Atomic conditional update prevents overwriting an existing signature.
 const updated=checked(await db().from('membership_enrollments').update(payload).eq('id',row.id).is(col,null).select('*').maybeSingle());
 const current=updated || checked(await db().from('membership_enrollments').select('*').eq('id',row.id).single());
 const document=await saveDocument(current,isRep?'executed':'customer'); return {row:current,document};
}
export async function queueEmail(row:any, kind:string, recipient:string, html:string) {
 checked(await db().from('membership_email_deliveries').upsert({enrollment_id:row.id,kind,recipient,payload:{subject:'Big City Plumbing and Heating - Navien Care Membership',html:html.replace(/\n\s*/g,'').trim()}},{onConflict:'enrollment_id,kind,recipient',ignoreDuplicates:true}));
}
export async function sendPending(row:any) {
 const cutoff=new Date(Date.now()-10*60000).toISOString();
 checked(await db().from('membership_email_deliveries').update({status:'failed'}).eq('enrollment_id',row.id).eq('status','sending').lt('attempted_at',cutoff).gt('attempted_at',new Date(Date.now()-23*3600000).toISOString()));
 const jobs=checked(await db().from('membership_email_deliveries').select('*').eq('enrollment_id',row.id).in('status',['pending','failed']));
 for(const job of jobs){
  const claimed=checked(await db().from('membership_email_deliveries').update({status:'sending',attempted_at:new Date().toISOString()}).eq('id',job.id).in('status',['pending','failed']).select('*').maybeSingle()); if(!claimed)continue;
  try {
   const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${Deno.env.get('RESEND_API_KEY')}`,'Content-Type':'application/json','Idempotency-Key':`membership-${job.id}`},body:JSON.stringify({from:'Big City Plumbing and Heating <noreply@bigcityplumbing.com>',to:[job.recipient],subject:job.payload.subject,html:job.payload.html})});
   if(!response.ok)throw new Error('Email delivery failed'); const result=await response.json();checked(await db().from('membership_email_deliveries').update({status:'sent',provider_id:result.id,sent_at:new Date().toISOString()}).eq('id',job.id));
  } catch {checked(await db().from('membership_email_deliveries').update({status:'failed'}).eq('id',job.id));}
 }
}
export async function emailSigningLink(row:any, token:string, origin:string, kind='signing-link', enqueueOnly=false) {
 origin=emailOrigin(origin);
 const link=`${origin}/membership-agreement?token=${token}&env=${row.environment}`;
 await queueEmail(row,kind,row.email,`<p>Hello ${escape(row.customer_name)},</p><p>Please review and sign your Navien maintenance agreement. Your private link expires in 30 days.</p><p><a href="${escape(link)}">Review and sign your agreement</a></p><p>Call 631-361-9500 for assistance.</p>`); if(!enqueueOnly) await sendPending(row);
}
export async function emailDocument(row:any, stage:string, token:string | undefined, origin:string) {
 origin=emailOrigin(origin);
 const link=token?`${origin}/membership-agreement?token=${token}&env=${row.environment}`:null;
 await queueEmail(row,`${stage}-signed`,row.email,`<p>Hello ${escape(row.customer_name)},</p><p>${stage==='executed'?'Both parties have signed your maintenance agreement.':'Your customer signature is saved. Company countersignature is pending.'}</p>${link?`<p><a href="${escape(link)}">View and download your signed copy</a></p>`:'<p>Use your private agreement link to download the signed copy, or contact our office.</p>'}<p>Call 631-361-9500 for assistance.</p>`);
 for(const recipient of ['mike@bigcityplumbing.com','diane@bigcityplumbing.com','info@bigcityplumbing.com']) await queueEmail(row,`${stage}-staff`,recipient,`<p>Navien membership for ${escape(row.customer_name)}: ${stage==='executed'?'fully signed':'customer signed, awaiting company countersignature'}.</p><p><a href="${origin}/admin">View Memberships in the admin area</a></p>`);
 await sendPending(row);
}

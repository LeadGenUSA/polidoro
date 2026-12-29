import {useState} from 'react';
import {useSearchParams, Link} from 'react-router-dom';
import type {Tables} from '@/integrations/supabase/types';
import {membershipSearch} from '@/lib/membership';
import {Badge} from '@/components/ui/badge';
import type {PostgrestFilterBuilder} from '@supabase/postgrest-js';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {membershipEnvironment} from '@/lib/stripe';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow} from '@/components/ui/table';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {SignaturePad} from '@/components/SignaturePad';
import {toast} from 'sonner';

type Enrollment = {
  id:string;
  created_at:string;
  phone:string|null;
  equipment_model:string|null;
  serial_number:string|null;
  customer_name:string;
  email:string;
  service_address:string;
  installation_free_year:boolean;
  payment_status:string;
  subscription_status:string|null;
  renewal_at:string|null;
  cancel_at_period_end:boolean;
  customer_signed_at:string|null;
  representative_signed_at:string|null;
};

const PAGE_SIZE = 25;
type ManualMembership = Tables<'memberships'>;
type ListRow = {source:'manual'; record:ManualMembership} | {source:'online'; record:Enrollment};

const EMAIL_LABELS:Record<string,string> = {
  'signing-link':'Private signing link sent to the customer',
  'enrolled-customer':'Enrollment confirmation sent to the customer',
  'enrolled-staff':'New enrollment alert sent to staff',
  'customer-signed':'Customer signature confirmation sent to the customer',
  'customer-staff':'Customer signature alert sent to staff',
  'executed-signed':'Fully signed agreement sent to the customer',
  'executed-staff':'Fully signed alert sent to staff',
};

function emailLabel(kind:string){return EMAIL_LABELS[kind] || kind.replace(/-/g,' ');}

function planLabel(row:Enrollment){return row.installation_free_year ? 'New installation — first year free' : 'Paid membership';}

function paymentLabel(row:Enrollment){
  if(row.payment_status==='no_payment_required' || (row.installation_free_year && row.subscription_status==='trialing')) return 'Free installation year';
  if(row.payment_status==='paid') return 'Paid';
  if(row.payment_status==='pending') return 'Not paid yet';
  return row.payment_status;
}

function signatureLabel(row:Enrollment){
  if(row.representative_signed_at) return 'Fully signed';
  if(row.customer_signed_at) return 'Awaiting company signature';
  return 'Awaiting customer signature';
}

const STATUS_OPTIONS = [
  {value:'all', label:'All statuses'},
  {value:'awaiting-customer', label:'Awaiting customer signature'},
  {value:'awaiting-company', label:'Awaiting company signature'},
  {value:'fully-signed', label:'Fully signed'},
  {value:'paid', label:'Paid'},
  {value:'free-year', label:'Free installation year'},
  {value:'unpaid', label:'Not paid yet'},
];

export function MembershipPaymentRecords({onEditManual,onAddManual}:{onEditManual:(member:ManualMembership)=>void;onAddManual:()=>void}){
  const [params,setParams]=useSearchParams();
  const env=membershipEnvironment();
  const search=params.get('enrollmentSearch')||'';
  const status=params.get('enrollmentStatus')||'all';
  const source=params.get('membershipSource')||'all';
  const currentPage=Math.max(0,Number(params.get('enrollmentPage'))||0);
  const [selected,setSelected]=useState<string|null>(null);
  const [name,setName]=useState('');
  const [consent,setConsent]=useState(false);
  const [strokes,setStrokes]=useState<number[][][]>([]);
  const [inviteOpen,setInviteOpen]=useState(false);
  const [customer,setCustomer]=useState({customer_name:'',email:'',service_address:'',phone:'',equipment_model:'',serial_number:''});
  const [link,setLink]=useState('');
  const client=useQueryClient();

  const query=useQuery({
    queryKey:['membership-payments-admin',env,search,status,source,currentPage],
    queryFn:async()=>{
      const term=membershipSearch(search);
      const limit=(currentPage+1)*PAGE_SIZE;
      async function load(kind:'manual'|'online'){
        const rows:ListRow[]=[];
        if(source!=='all' && source!==kind)return {rows,count:0};
        if(kind==='online' && !env)return {rows,count:0};
        if(kind==='manual' && ['awaiting-customer','awaiting-company','fully-signed','free-year'].includes(status))return {rows,count:0};
        let count=0;
        while(rows.length<limit){
          let request:PostgrestFilterBuilder<any,any,any,any>=kind==='manual'
            ? supabase.from('memberships').select('*',{count:'exact'})
            : supabase.from('membership_enrollments').select('id,created_at,customer_name,email,phone,service_address,equipment_model,serial_number,installation_free_year,payment_status,subscription_status,renewal_at,cancel_at_period_end,customer_signed_at,representative_signed_at',{count:'exact'}).eq('environment',env!);
          request=request.order('created_at',{ascending:false}).order('id',{ascending:false}).range(rows.length,limit-1);
          if(term)request=request.or(['customer_name','email','phone','service_address','equipment_model','serial_number',...(kind==='manual'?['notes']:[])].map(key=>`${key}.ilike.%${term}%`).join(','));
          if(kind==='online'){
            if(status==='awaiting-customer')request=request.is('customer_signed_at',null);
            if(status==='awaiting-company')request=request.not('customer_signed_at','is',null).is('representative_signed_at',null);
            if(status==='fully-signed')request=request.not('representative_signed_at','is',null);
            if(status==='paid')request=request.eq('payment_status','paid');
            if(status==='free-year')request=request.eq('installation_free_year',true);
            if(status==='unpaid')request=request.eq('payment_status','pending');
          }else{
            if(status==='paid')request=request.gt('amount_paid',0);
            if(status==='unpaid')request=request.eq('amount_paid',0);
          }
          const result=await request;
          if(result.error)throw result.error;
          count=result.count||0;
          if(!result.data.length)break;
          rows.push(...result.data.map(record=>({source:kind,record}) as ListRow));
          if(rows.length>=count)break;
        }
        return {rows,count};
      }
      const [manual,online]=await Promise.all([load('manual'),load('online')]);
      const rows=[...manual.rows,...online.rows].sort((a,b)=>b.record.created_at.localeCompare(a.record.created_at)||b.record.id.localeCompare(a.record.id)||a.source.localeCompare(b.source));
      return {rows:rows.slice(currentPage*PAGE_SIZE,(currentPage+1)*PAGE_SIZE),count:manual.count+online.count};
    },
  });

  async function call(action:string,extra:Record<string,unknown>={}){
    const {data,error}=await supabase.functions.invoke('membership-payments',{body:{action,environment:env,id:selected,origin:window.location.origin,...extra}});
    if(error||data?.error){
      const responseMessage=error?.context instanceof Response ? await error.context.clone().json().then(body=>typeof body.error==='string'?body.error:null).catch(()=>null) : null;
      throw new Error(data?.error||responseMessage||'Unable to complete membership action. Please try again.');
    }
    return data;
  }

  const detail=useQuery({
    queryKey:['membership-payment-detail',selected,env],
    enabled:!!selected,
    queryFn:async()=>{
      const [record,deliveries]=await Promise.all([
        call('admin-document'),
        supabase.from('membership_email_deliveries').select('kind,recipient,status,sent_at').eq('enrollment_id',selected!),
      ]);
      if(deliveries.error)throw deliveries.error;
      return {...record,deliveries:deliveries.data};
    },
  });

  const action=useMutation({
    mutationFn:({type,extra}:{type:string;extra?:Record<string,unknown>})=>call(type,extra),
    onSuccess:async(data)=>{
      if(data.url)setLink(data.url);
      await client.invalidateQueries({queryKey:['membership-payment-detail']});
      await client.invalidateQueries({queryKey:['membership-payments-admin']});
      toast.success(data.url?'Private link prepared':'Membership action saved');
    },
    onError:(e:Error)=>toast.error(e.message),
  });

  const pageCount=Math.max(1,Math.ceil((query.data?.count||0)/PAGE_SIZE));
  const page=currentPage;
  const visible=query.data?.rows||[];

  function updateParams(mutate:(next:URLSearchParams)=>void){
    setParams(previous=>{const next=new URLSearchParams(previous);mutate(next);return next;});
  }


  return <section aria-label="Combined membership list" className="border rounded-xl p-5 space-y-5">
    <div className="flex flex-wrap justify-between gap-3">
      <div>
        <h2 className="font-bold text-2xl">Memberships</h2>
        <p className="text-muted-foreground">Manual staff records and online signups in one list. Manual entry never charges a customer. Online signups shown here are {env==='sandbox'?'test':'live'} records.</p>
      </div>
      <div className="flex flex-wrap gap-2"><Button onClick={onAddManual}>Add Membership</Button><Button variant="secondary" disabled={!env} onClick={()=>{setSelected(null);setLink('');setInviteOpen(true);}}>Invite new installation</Button></div>
    </div>

    <Link to="/navien-care-membership" className="text-primary underline text-sm">View membership page</Link>
    <div className="grid lg:grid-cols-[1fr_180px_220px] gap-4">
      <div>
        <Label htmlFor="enrollment-search">Search memberships</Label>
        <Input id="enrollment-search" placeholder="Search name, contact, address, equipment or notes…" value={search}
          onChange={event=>updateParams(next=>{next.set('enrollmentSearch',event.target.value);next.delete('enrollmentPage');})}/>
      </div>
      <div><Label htmlFor="membership-source">Source</Label><Select value={source} onValueChange={value=>updateParams(next=>{next.set('membershipSource',value);next.delete('enrollmentPage');})}><SelectTrigger id="membership-source"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All sources</SelectItem><SelectItem value="manual">Manual</SelectItem><SelectItem value="online">Online</SelectItem></SelectContent></Select></div>
      <div>
        <Label htmlFor="enrollment-status">Status</Label>
        <Select value={status} onValueChange={value=>updateParams(next=>{next.set('enrollmentStatus',value);next.delete('enrollmentPage');})}>
          <SelectTrigger id="enrollment-status"><SelectValue placeholder="All statuses"/></SelectTrigger>
          <SelectContent>{STATUS_OPTIONS.map(option=><SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>
    </div>

    {query.isLoading?<p role="status">Loading memberships…</p>
      :query.error?<p role="alert">Memberships could not load.</p>
      :<>
        <p className="text-sm text-muted-foreground">{query.data?.count||0} matching membership records</p>
        {!visible.length&&<p className="py-8 text-center text-muted-foreground">{search||status!=='all'||source!=='all'?'No memberships match these filters.':'No memberships yet.'}</p>}
        {!!visible.length&&<div className="overflow-x-auto border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Service address</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Subscription</TableHead>
                <TableHead>Renewal / next billing</TableHead>
                <TableHead>Signature</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map(item=>item.source==='manual'?<TableRow key={`manual-${item.record.id}`}>
                <TableCell><Badge variant="outline">Manual</Badge></TableCell>
                <TableCell className="font-medium whitespace-nowrap">{item.record.customer_name}</TableCell>
                <TableCell className="whitespace-nowrap">{item.record.email||'Not recorded'}{item.record.phone&&<div>{item.record.phone}</div>}</TableCell>
                <TableCell>{item.record.service_address||'Not recorded'}</TableCell>
                <TableCell className="whitespace-nowrap">Staff-entered membership</TableCell>
                <TableCell className="whitespace-nowrap">{item.record.amount_paid==null?'Not recorded':`$${Number(item.record.amount_paid).toFixed(2)} recorded`}{item.record.payment_method&&<div>{item.record.payment_method}</div>}</TableCell>
                <TableCell>No automatic billing</TableCell>
                <TableCell className="whitespace-nowrap">{item.record.renewal_date||'Not recorded'}</TableCell>
                <TableCell>Not an online agreement</TableCell>
                <TableCell><Button variant="outline" size="sm" aria-label={`Edit membership for ${item.record.customer_name}`} onClick={()=>onEditManual(item.record)}>Edit manual record</Button></TableCell>
              </TableRow>:(row=><TableRow key={`online-${row.id}`}>
                <TableCell><Badge>Online</Badge></TableCell>
                <TableCell className="font-medium whitespace-nowrap">{row.customer_name}</TableCell>
                <TableCell className="whitespace-nowrap">{row.email}{row.phone&&<div>{row.phone}</div>}</TableCell>
                <TableCell className="min-w-[180px]">{row.service_address}</TableCell>
                <TableCell className="whitespace-nowrap">{planLabel(row)}</TableCell>
                <TableCell className="whitespace-nowrap">{paymentLabel(row)}</TableCell>
                <TableCell className="whitespace-nowrap">{row.subscription_status||'pending'}{row.cancel_at_period_end?' — cancels at period end':''}</TableCell>
                <TableCell className="whitespace-nowrap">{row.renewal_at?new Date(row.renewal_at).toLocaleDateString():'Pending'}</TableCell>
                <TableCell className="whitespace-nowrap">{signatureLabel(row)}</TableCell>
                <TableCell className="text-right"><Button variant="outline" size="sm" onClick={()=>{setSelected(row.id);setName('');setConsent(false);setStrokes([]);setLink('');}}>View agreement and delivery</Button></TableCell>
              </TableRow>)(item.record))}
            </TableBody>
          </Table>
        </div>}
        <div className="flex items-center justify-between">
          <Button variant="outline" disabled={page===0} onClick={()=>updateParams(next=>{next.set('enrollmentPage',String(page-1));})}>Previous memberships</Button>
          <span className="text-sm">Page {page+1} of {pageCount}</span>
          <Button variant="outline" disabled={page+1>=pageCount} onClick={()=>updateParams(next=>{next.set('enrollmentPage',String(page+1));})}>Next memberships</Button>
        </div>
      </>}

    <Dialog open={inviteOpen} onOpenChange={setInviteOpen}><DialogContent><DialogHeader><DialogTitle>Verified new-installation invitation</DialogTitle><DialogDescription>Only issue this after confirming eligibility. The first year is free, then $325 annually. The link expires in 30 days and must match the exact email and service address.</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={e=>{e.preventDefault();action.mutate({type:'invite',extra:{customer,id:undefined}});}}>
        {(['customer_name','email','service_address'] as const).map((key,i)=><div key={key}><Label htmlFor={`invite-${key}`}>{['Customer name','Customer email','Service address'][i]}</Label><Input id={`invite-${key}`} required type={key==='email'?'email':'text'} value={customer[key]} onChange={e=>setCustomer({...customer,[key]:e.target.value})}/></div>)}
        <Button disabled={action.isPending} type="submit">Create private invitation</Button>
      </form>
      {link&&<div><Label htmlFor="invite-link">Copy this private invitation</Label><Input id="invite-link" readOnly value={link}/><p className="text-sm">Send it only to the verified customer. Keep the email and address spelling exactly as entered.</p></div>}
    </DialogContent></Dialog>

    <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(null);}}><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Membership agreement and delivery</DialogTitle><DialogDescription>Customer and company signatures are separate. Email failure never reverses payment or a saved signature.</DialogDescription></DialogHeader>
      {detail.isLoading?<p>Loading agreement…</p>
        :detail.error?<p role="alert">{detail.error.message}</p>
        :detail.data&&<div className="space-y-5">
          <h3 className="font-bold">{detail.data.customer_name}</h3>
          {detail.data.documents.map((d:any)=><a key={d.stage} className="block text-primary underline" href={d.url}>Download {d.stage==='executed'?'fully signed':'customer-signed'} agreement</a>)}
          <Button variant="outline" onClick={()=>action.mutate({type:'renew-link'})} disabled={action.isPending}>Email fresh private link</Button>
          {link&&<Input readOnly value={link} aria-label="Fresh private agreement link"/>}
          <h3 className="font-bold">Email delivery</h3>
          {detail.data.deliveries.length?detail.data.deliveries.map((d:any,i:number)=><p key={i} className="text-sm">{emailLabel(d.kind)} — {d.recipient} ({d.status})</p>):<p className="text-sm text-muted-foreground">No emails recorded for this enrollment yet.</p>}
          <Button variant="outline" onClick={()=>action.mutate({type:'retry-email'})} disabled={action.isPending}>Retry failed emails</Button>
          {detail.data.customer_signed_at&&!detail.data.representative_signed_at?<form className="space-y-4 border-t pt-4" onSubmit={e=>{e.preventDefault();action.mutate({type:'countersign',extra:{signature:{name,consent,strokes}}});}}>
            <h3 className="font-bold text-xl">Company countersignature</h3>
            <Label htmlFor="representative-name">Representative full name</Label>
            <Input id="representative-name" required value={name} onChange={e=>setName(e.target.value)}/>
            <SignaturePad value={strokes} onChange={setStrokes}/>
            <label className="flex gap-3 text-sm"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/><span>I am authorized to sign for Big City Plumbing and Heating and consent to this electronic countersignature.</span></label>
            <Button variant="secondary" type="submit" disabled={!consent||!strokes.length||!name.trim()||action.isPending}>Countersign agreement</Button>
          </form>:<p>{detail.data.representative_signed_at?'Both parties have signed.':'The customer must sign before company countersigning.'}</p>}
        </div>}
    </DialogContent></Dialog>
  </section>;
}

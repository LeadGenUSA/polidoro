import {render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {MembershipPaymentRecords} from '@/components/admin/MembershipPaymentRecords';
import {vi, test, expect, beforeEach} from 'vitest';

const state=vi.hoisted(()=>({calls:[] as {table:string;method:string;args:unknown[]}[], rows:{} as Record<string,any[]>}));
vi.mock('@/lib/stripe',()=>({membershipEnvironment:()=> 'sandbox'}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:(table:string)=>{
  const builder:any={};
  for(const method of ['select','eq','order','range','or','is','not','gt'])builder[method]=(...args:unknown[])=>{state.calls.push({table,method,args});return builder;};
  builder.then=(resolve:any)=>resolve({data:state.rows[table]||[],count:(state.rows[table]||[]).length,error:null});
  return builder;
}}}));
function open(params=''){
 render(<MemoryRouter initialEntries={[`/admin${params}`]}><QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MembershipPaymentRecords onAddManual={()=>{}} onEditManual={()=>{}}/></QueryClientProvider></MemoryRouter>);
}
beforeEach(()=>{state.calls=[];state.rows={};});
test('combines independent manual and online records with the same id without dropping either',async()=>{
 const base={id:'same-id',created_at:'2026-12-29T00:00:00Z',email:'check@example.com',service_address:'Test address'};
 state.rows.memberships=[{...base,customer_name:'Manual customer',amount_paid:300}];
 state.rows.membership_enrollments=[{...base,customer_name:'Online customer',payment_status:'paid'}];
 open();
 await screen.findByRole('cell',{name:'Manual customer'});
 expect(screen.getByRole('cell',{name:'Online customer'})).toBeInTheDocument();
 expect(state.calls).toContainEqual({table:'membership_enrollments',method:'eq',args:['environment','sandbox']});
});
test('manual source filter never requests online records',async()=>{
 open('?membershipSource=manual');
 await waitFor(()=>expect(state.calls.some(call=>call.table==='memberships')).toBe(true));
 expect(state.calls.some(call=>call.table==='membership_enrollments')).toBe(false);
});
test('signature filter excludes manual records and applies signature filtering to online query',async()=>{
 open('?enrollmentStatus=awaiting-company&enrollmentSearch=Rob');
 await waitFor(()=>expect(state.calls).toContainEqual({table:'membership_enrollments',method:'is',args:['representative_signed_at',null]}));
 expect(state.calls).toContainEqual({table:'membership_enrollments',method:'not',args:['customer_signed_at','is',null]});
 expect(state.calls.some(call=>call.table==='memberships')).toBe(false);
 expect(state.calls.some(call=>call.method==='or'&&String(call.args[0]).includes('customer_name.ilike.%Rob%'))).toBe(true);
});

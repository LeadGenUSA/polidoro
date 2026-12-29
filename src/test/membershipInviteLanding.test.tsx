import {describe,it,expect,vi,beforeEach,afterEach} from 'vitest';
import {render,cleanup} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {installationInviteUrl} from '../../supabase/functions/_shared/membership-rules';

vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke:vi.fn()}}}));
vi.mock('@/hooks/useAuth',()=>({useAuth:()=>({isAdmin:true})}));
vi.mock('@/lib/stripe',()=>({getStripe:()=>null,membershipEnvironment:()=>'sandbox'}));
vi.mock('@stripe/react-stripe-js',()=>({EmbeddedCheckoutProvider:({children}:{children:any})=>children,EmbeddedCheckout:()=>null}));
vi.mock('@/components/AgreementPreview',()=>({AgreementPreview:()=>null}));
vi.mock('@/components/TurnstileWidget',()=>({default:()=>null}));

import {MembershipEnrollment} from '@/components/MembershipEnrollment';

 const TOKEN='a'.repeat(64);
 const renderPage=(path:string)=>render(
  <QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[path]}><MembershipEnrollment/></MemoryRouter></QueryClientProvider>
 );

describe('private installation invitation landing',()=>{
 let scrollIntoView:any;

 beforeEach(()=>{scrollIntoView=vi.fn();HTMLElement.prototype.scrollIntoView=scrollIntoView;vi.useFakeTimers();});
 afterEach(()=>{vi.useRealTimers();cleanup();});

 it('sends staff invitation links straight to the membership signup section',()=>{
  expect(installationInviteUrl('https://polidoro.lovable.app',TOKEN)).toBe(`https://polidoro.lovable.app/navien-care-membership?installation_invite=${TOKEN}#enroll`);
 });

 it('jumps to the signup form when the page opens from a private invitation link',()=>{
  renderPage(`/navien-care-membership?installation_invite=${TOKEN}#enroll`);
  vi.advanceTimersByTime(200);
  expect(scrollIntoView).toHaveBeenCalledWith({behavior:'smooth',block:'start'});
 });

 it('leaves the page where it is when opened without an invitation link',()=>{
  renderPage('/navien-care-membership');
  vi.advanceTimersByTime(200);
  expect(scrollIntoView).not.toHaveBeenCalled();
 });
});

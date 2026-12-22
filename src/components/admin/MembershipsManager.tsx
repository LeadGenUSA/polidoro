import { useState } from 'react';
import { MembershipPaymentRecords } from './MembershipPaymentRecords';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { membershipFields, emptyMembership, membershipPayload, membershipSearch, type MembershipForm } from '@/lib/membership';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Loader2, Plus } from 'lucide-react';

type Membership = Tables<'memberships'>;
const PAGE_SIZE = 25;
export function MembershipsManager() {
  const [params, setParams] = useSearchParams();
  const search = params.get('memberSearch') || '';
  const page = Math.max(0, Number(params.get('memberPage')) || 0);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Membership | null>(null);
  const [form, setForm] = useState<MembershipForm>({ ...emptyMembership });
  const client = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['memberships', search, page],
    queryFn: async () => {
      const rows: Membership[] = [];
      let count = 0;
      const term = membershipSearch(search);
      while (rows.length < PAGE_SIZE) {
        let query = supabase.from('memberships').select('*', { count: 'exact' })
          .order('created_at', { ascending: false }).order('id', { ascending: false })
          .range(page * PAGE_SIZE + rows.length, page * PAGE_SIZE + PAGE_SIZE - 1);
        if (term) query = query.or(['customer_name', 'email', 'phone', 'service_address', 'equipment_model', 'serial_number', 'notes'].map(key => `${key}.ilike.%${term}%`).join(','));
        const result = await query;
        if (result.error) throw result.error;
        count = result.count || 0;
        if (!result.data.length) break;
        rows.push(...result.data);
        if (page * PAGE_SIZE + rows.length >= count) break;
      }
      return { rows, count };
    },
  });
  const save = useMutation({
    mutationFn: async () => {
      const payload = membershipPayload(form);
      const result = editing
        ? await supabase.from('memberships').update(payload).eq('id', editing.id).select('id').single()
        : await supabase.from('memberships').insert(payload).select('id').single();
      if (result.error) throw result.error;
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['memberships'] });
      setOpen(false);
      toast.success('Membership saved');
    },
    onError: (error: Error) => toast.error(error.message),
  });
  function openForm(member: Membership | null) {
    setEditing(member);
    setForm(member ? Object.fromEntries(membershipFields.map(([key]) => [key, member[key] == null ? '' : String(member[key])])) as MembershipForm : { ...emptyMembership });
    setOpen(true);
  }
  function setPage(next: number) {
    setParams(previous => { previous.set('memberPage', String(next)); return previous; });
  }
  return <section aria-label="Membership management" className="space-y-6">
    <MembershipPaymentRecords />
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h2 className="font-heading text-2xl font-bold">Memberships</h2>
        <p className="text-muted-foreground">Staff-managed Navien Care membership records. Adding a record does not charge the customer.</p>
        <Link to="/navien-care-membership" className="text-primary underline text-sm">View membership page</Link>
      </div>
      <Button onClick={() => openForm(null)}><Plus className="w-4 h-4 mr-2" />Add Membership</Button>
    </div>
    <div><Label htmlFor="member-search">Search memberships</Label>
      <Input id="member-search" placeholder="Search name, contact, address, equipment or notes…" value={search}
        onChange={event => setParams(previous => { previous.set('memberSearch', event.target.value); previous.delete('memberPage'); return previous; })} />
    </div>
    {isLoading ? <p role="status"><Loader2 className="inline w-4 h-4 animate-spin mr-2" />Loading memberships…</p>
      : error ? <div role="alert">Unable to load memberships. <Button variant="outline" onClick={() => refetch()}>Try again</Button></div>
      : <>
        <p className="text-sm text-muted-foreground">{data?.count || 0} membership records</p>
        {!data?.rows.length && <Card><CardContent className="py-12 text-center"><h3 className="font-semibold">{search ? 'No matching memberships' : 'No memberships yet'}</h3><p className="text-muted-foreground">{search ? 'Try a different search.' : 'Use Add Membership to record your first customer.'}</p></CardContent></Card>}
        <div className="grid md:grid-cols-2 gap-4">{data?.rows.map(member => <Card key={member.id}><CardContent className="pt-6 space-y-3">
          <div className="flex justify-between gap-3"><h3 className="font-heading text-lg font-semibold">{member.customer_name}</h3><Button variant="outline" size="sm" aria-label={`Edit membership for ${member.customer_name}`} onClick={() => openForm(member)}>Edit</Button></div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">{membershipFields.filter(([key]) => key !== 'customer_name').map(([key, label]) => <div key={key} className={key === 'notes' || key === 'service_address' ? 'col-span-2' : ''}><dt className="text-muted-foreground">{label}</dt><dd className="whitespace-pre-wrap break-words">{member[key] == null || member[key] === '' ? 'Not recorded' : key === 'amount_paid' ? `$${Number(member[key]).toFixed(2)}` : String(member[key])}</dd></div>)}</dl>
        </CardContent></Card>)}</div>
        <div className="flex items-center justify-between"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button><span className="text-sm">Page {page + 1}</span><Button variant="outline" disabled={(page + 1) * PAGE_SIZE >= (data?.count || 0)} onClick={() => setPage(page + 1)}>Next</Button></div>
      </>}
    <Dialog open={open} onOpenChange={value => { if (!save.isPending) setOpen(value); }}><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{editing ? 'Edit Membership' : 'Add Membership'}</DialogTitle><DialogDescription>Only customer name is required. Record actual dates and payments; no automatic renewal or payment is started.</DialogDescription></DialogHeader>
      <form onSubmit={event => { event.preventDefault(); save.mutate(); }} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">{membershipFields.map(([key, label, type]) => <div key={key} className={type === 'textarea' ? 'sm:col-span-2' : ''}><Label htmlFor={`member-${key}`}>{label}{key === 'customer_name' ? ' *' : ''}</Label>{type === 'textarea' ? <Textarea id={`member-${key}`} value={form[key]} onChange={event => setForm(previous => ({ ...previous, [key]: event.target.value }))} /> : <Input id={`member-${key}`} type={type} required={key === 'customer_name'} min={type === 'number' ? '0' : undefined} step={type === 'number' ? '0.01' : undefined} value={form[key]} onChange={event => setForm(previous => ({ ...previous, [key]: event.target.value }))} />}</div>)}</div>
        <DialogFooter><Button type="button" variant="outline" disabled={save.isPending} onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save Membership'}</Button></DialogFooter>
      </form>
    </DialogContent></Dialog>
  </section>;
}

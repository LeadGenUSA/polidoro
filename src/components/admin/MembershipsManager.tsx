import { useState } from 'react';
import { MembershipPaymentRecords } from './MembershipPaymentRecords';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { membershipFields, emptyMembership, membershipPayload, type MembershipForm } from '@/lib/membership';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';

type Membership = Tables<'memberships'>;
export function MembershipsManager() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Membership | null>(null);
  const [form, setForm] = useState<MembershipForm>({ ...emptyMembership });
  const client = useQueryClient();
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
      await client.invalidateQueries({ queryKey: ['membership-payments-admin'] });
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
  return <section aria-label="Membership management" className="space-y-6">
    <MembershipPaymentRecords onEditManual={openForm} onAddManual={() => openForm(null)} />
    <Dialog open={open} onOpenChange={value => { if (!save.isPending) setOpen(value); }}><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{editing ? 'Edit Membership' : 'Add Membership'}</DialogTitle><DialogDescription>Only customer name is required. Record actual dates and payments; no automatic renewal or payment is started.</DialogDescription></DialogHeader>
      <form onSubmit={event => { event.preventDefault(); save.mutate(); }} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">{membershipFields.map(([key, label, type]) => <div key={key} className={type === 'textarea' ? 'sm:col-span-2' : ''}><Label htmlFor={`member-${key}`}>{label}{key === 'customer_name' ? ' *' : ''}</Label>{type === 'textarea' ? <Textarea id={`member-${key}`} value={form[key]} onChange={event => setForm(previous => ({ ...previous, [key]: event.target.value }))} /> : <Input id={`member-${key}`} type={type} required={key === 'customer_name'} min={type === 'number' ? '0' : undefined} step={type === 'number' ? '0.01' : undefined} value={form[key]} onChange={event => setForm(previous => ({ ...previous, [key]: event.target.value }))} />}</div>)}</div>
        <DialogFooter><Button type="button" variant="outline" disabled={save.isPending} onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save Membership'}</Button></DialogFooter>
      </form>
    </DialogContent></Dialog>
  </section>;
}

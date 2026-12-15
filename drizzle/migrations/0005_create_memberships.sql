CREATE TABLE public.memberships (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 customer_name text NOT NULL,
 email text,
 phone text,
 service_address text,
 equipment_model text,
 serial_number text,
 start_date date,
 renewal_date date,
 amount_paid numeric(10,2),
 payment_method text,
 notes text,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.memberships TO authenticated;
GRANT ALL ON public.memberships TO service_role;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view memberships" ON public.memberships FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins can add memberships" ON public.memberships FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins can edit memberships" ON public.memberships FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX memberships_created_id_idx ON public.memberships (created_at DESC, id DESC);
CREATE INDEX memberships_renewal_idx ON public.memberships (renewal_date);
CREATE TRIGGER memberships_updated_at BEFORE UPDATE ON public.memberships FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
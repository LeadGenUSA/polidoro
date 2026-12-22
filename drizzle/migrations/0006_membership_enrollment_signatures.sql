CREATE TABLE public.membership_enrollments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), environment text NOT NULL, customer_name text NOT NULL, email text NOT NULL, phone text, service_address text NOT NULL, equipment_model text, serial_number text,
 installation_free_year boolean NOT NULL DEFAULT false, stripe_session_id text, stripe_subscription_id text, stripe_customer_id text, payment_status text NOT NULL DEFAULT 'pending', subscription_status text, renewal_at timestamptz, cancel_at_period_end boolean NOT NULL DEFAULT false,
 access_token_hash text NOT NULL UNIQUE, access_expires_at timestamptz NOT NULL, checkout_ready boolean NOT NULL DEFAULT false, agreement_version text NOT NULL DEFAULT '2026-12-22-rev3', customer_signature jsonb, customer_signed_at timestamptz, representative_signature jsonb, representative_signed_at timestamptz, representative_user_id uuid, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT membership_environment CHECK (environment IN ('sandbox','live')), UNIQUE(environment,stripe_session_id), UNIQUE(environment,stripe_subscription_id));
CREATE INDEX membership_enrollments_list ON public.membership_enrollments(environment,created_at DESC,id);
GRANT SELECT ON public.membership_enrollments TO authenticated; GRANT ALL ON public.membership_enrollments TO service_role;
ALTER TABLE public.membership_enrollments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read payment enrollments" ON public.membership_enrollments FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()),'admin')));
CREATE TABLE public.membership_installation_invites (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token_hash text NOT NULL UNIQUE, email text NOT NULL, service_address text NOT NULL, environment text NOT NULL, expires_at timestamptz NOT NULL, enrollment_id uuid REFERENCES public.membership_enrollments(id), created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX membership_invites_enrollment ON public.membership_installation_invites(enrollment_id);
GRANT SELECT ON public.membership_installation_invites TO authenticated; GRANT ALL ON public.membership_installation_invites TO service_role;
ALTER TABLE public.membership_installation_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read installation invites" ON public.membership_installation_invites FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()),'admin')));
CREATE TABLE public.membership_agreement_documents (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), enrollment_id uuid NOT NULL REFERENCES public.membership_enrollments(id), stage text NOT NULL, storage_path text NOT NULL UNIQUE, sha256 text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(enrollment_id,stage));
CREATE INDEX membership_documents_enrollment ON public.membership_agreement_documents(enrollment_id);
GRANT SELECT ON public.membership_agreement_documents TO authenticated; GRANT ALL ON public.membership_agreement_documents TO service_role;
ALTER TABLE public.membership_agreement_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read signed agreements" ON public.membership_agreement_documents FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()),'admin')));
CREATE TABLE public.membership_email_deliveries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), enrollment_id uuid NOT NULL REFERENCES public.membership_enrollments(id), kind text NOT NULL, recipient text NOT NULL, status text NOT NULL DEFAULT 'pending', payload jsonb NOT NULL, provider_id text, attempted_at timestamptz, sent_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(enrollment_id,kind,recipient));
CREATE INDEX membership_deliveries_enrollment ON public.membership_email_deliveries(enrollment_id);
GRANT SELECT ON public.membership_email_deliveries TO authenticated; GRANT ALL ON public.membership_email_deliveries TO service_role;
ALTER TABLE public.membership_email_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read agreement deliveries" ON public.membership_email_deliveries FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Admins download membership agreements" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='membership-agreements' AND (select public.has_role((select auth.uid()),'admin')));
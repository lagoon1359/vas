-- Visitors table
CREATE TABLE IF NOT EXISTS public.visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  email text NOT NULL,
  full_name text NOT NULL,
  passport_number text NOT NULL,
  nationality text NOT NULL,
  date_of_birth date,
  travel_date date,
  purpose text,
  qr_code text, -- stores QR payload/id
  status text DEFAULT 'registered', -- registered | cleared | flagged
  passport_url text -- storage path for uploaded passport
);

-- Arrivals processing log
CREATE TABLE IF NOT EXISTS public.arrivals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE CASCADE,
  officer_id uuid, -- auth.user id of officer
  port text, -- airport/seaport
  decision text, -- cleared/secondary/denied
  notes text
);

-- Profiles for roles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY, -- auth.users.id
  email text,
  role text CHECK (role IN ('visitor','officer','admin')) NOT NULL DEFAULT 'visitor',
  full_name text,
  created_at timestamptz DEFAULT now()
);

-- Create storage bucket for passport documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('passport-docs', 'passport-docs', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policy for passport docs
CREATE POLICY "Users can upload passport docs" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'passport-docs');

CREATE POLICY "Users can view their own passport docs" ON storage.objects
FOR SELECT USING (bucket_id = 'passport-docs');

-- Enable RLS
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arrivals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies
-- Profiles: user can see and update their own profile
CREATE POLICY profiles_select_self ON public.profiles FOR SELECT USING (auth.uid() = id OR (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('officer','admin'))));
CREATE POLICY profiles_update_self ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY profiles_insert_self ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Visitors: visitors can access rows linked to their email; officers/admins can read all
CREATE POLICY visitors_read_own ON public.visitors FOR SELECT USING (
  email = auth.email() OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('officer','admin'))
);
CREATE POLICY visitors_insert_any ON public.visitors FOR INSERT WITH CHECK (true);
CREATE POLICY visitors_update_officer_admin ON public.visitors FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('officer','admin'))
);

-- Arrivals: only officers/admins insert/select; visitors cannot
CREATE POLICY arrivals_officer_admin_select ON public.arrivals FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('officer','admin'))
);
CREATE POLICY arrivals_officer_admin_insert ON public.arrivals FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('officer','admin'))
);

-- Helper view for dashboards
CREATE VIEW public.daily_arrivals AS
SELECT
  date_trunc('day', created_at) AS day,
  count(*) AS arrivals
FROM public.arrivals
GROUP BY 1
ORDER BY 1 DESC;

-- Seed admin helper (run manually with your admin JWT)
-- INSERT INTO public.profiles (id, email, role, full_name) VALUES ('<auth_user_uuid>', 'admin@example.com', 'admin', 'Admin User');

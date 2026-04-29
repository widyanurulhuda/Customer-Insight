DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('admin', 'sales', 'analyst', 'viewer');
  END IF;
END $$;

CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  unit TEXT,
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TABLE public.customer_entities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entity_name TEXT NOT NULL,
  parent_group TEXT NOT NULL DEFAULT 'Pertamina Group',
  business_line TEXT NOT NULL,
  region TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'subsidiary',
  estimated_sites INTEGER NOT NULL DEFAULT 1,
  current_services TEXT[] NOT NULL DEFAULT '{}',
  annual_revenue_potential NUMERIC(14,2) NOT NULL DEFAULT 0,
  digital_maturity_score INTEGER NOT NULL DEFAULT 50,
  relationship_status TEXT NOT NULL DEFAULT 'prospect',
  key_pain_points TEXT[] NOT NULL DEFAULT '{}',
  source TEXT NOT NULL DEFAULT 'survey',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.survey_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entity_id UUID NOT NULL REFERENCES public.customer_entities(id) ON DELETE CASCADE,
  respondent_role TEXT NOT NULL,
  demand_score INTEGER NOT NULL DEFAULT 50,
  pain_score INTEGER NOT NULL DEFAULT 50,
  budget_readiness INTEGER NOT NULL DEFAULT 50,
  timeline_months INTEGER NOT NULL DEFAULT 6,
  needs TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  interview_source TEXT,
  surveyed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.ai_market_insights (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entity_id UUID NOT NULL REFERENCES public.customer_entities(id) ON DELETE CASCADE,
  prediction_score INTEGER NOT NULL DEFAULT 50,
  lead_temperature TEXT NOT NULL DEFAULT 'warm',
  predicted_need TEXT NOT NULL,
  recommended_offer TEXT NOT NULL,
  next_best_action TEXT NOT NULL,
  confidence INTEGER NOT NULL DEFAULT 70,
  revenue_forecast NUMERIC(14,2) NOT NULL DEFAULT 0,
  model_version TEXT NOT NULL DEFAULT 'rule-based-v1',
  generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.export_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  export_type TEXT NOT NULL,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  row_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_customer_entities_region ON public.customer_entities(region);
CREATE INDEX idx_customer_entities_business_line ON public.customer_entities(business_line);
CREATE INDEX idx_customer_entities_revenue ON public.customer_entities(annual_revenue_potential DESC);
CREATE INDEX idx_survey_responses_entity ON public.survey_responses(entity_id);
CREATE INDEX idx_ai_market_insights_score ON public.ai_market_insights(prediction_score DESC);
CREATE INDEX idx_ai_market_insights_entity ON public.ai_market_insights(entity_id);

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customer_entities_updated_at
BEFORE UPDATE ON public.customer_entities
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_market_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.export_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can create their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated users can view customer entities"
ON public.customer_entities
FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Sales analysts and admins can manage customer entities"
ON public.customer_entities
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales') OR public.has_role(auth.uid(), 'analyst'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales') OR public.has_role(auth.uid(), 'analyst'));

CREATE POLICY "Authenticated users can view survey responses"
ON public.survey_responses
FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Sales analysts and admins can manage survey responses"
ON public.survey_responses
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales') OR public.has_role(auth.uid(), 'analyst'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales') OR public.has_role(auth.uid(), 'analyst'));

CREATE POLICY "Authenticated users can view AI insights"
ON public.ai_market_insights
FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Sales analysts and admins can manage AI insights"
ON public.ai_market_insights
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales') OR public.has_role(auth.uid(), 'analyst'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sales') OR public.has_role(auth.uid(), 'analyst'));

CREATE POLICY "Users can view their own export logs"
ON public.export_logs
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated users can create export logs"
ON public.export_logs
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

INSERT INTO public.customer_entities (entity_name, business_line, region, tier, estimated_sites, current_services, annual_revenue_potential, digital_maturity_score, relationship_status, key_pain_points, source)
VALUES
('Pertamina Hulu Rokan', 'Upstream Oil & Gas', 'RO 2 Sumatera', 'subsidiary', 72, ARRAY['Connectivity basic'], 18500000000, 62, 'warm', ARRAY['site terpencil', 'monitoring jaringan', 'SLA operasional'], 'initial mapping'),
('Pertamina Patra Niaga', 'Commercial & Trading', 'Nasional', 'subsidiary', 410, ARRAY['Corporate internet'], 29200000000, 74, 'active', ARRAY['integrasi outlet', 'keamanan data transaksi', 'dashboard operasional'], 'initial mapping'),
('Pertamina EP', 'Upstream Oil & Gas', 'Jawa Barat', 'subsidiary', 96, ARRAY[]::TEXT[], 16750000000, 58, 'prospect', ARRAY['komunikasi lapangan', 'asset tracking', 'predictive maintenance'], 'initial mapping'),
('Kilang Pertamina Internasional', 'Refinery', 'Nasional', 'subsidiary', 38, ARRAY['Managed network'], 22400000000, 69, 'warm', ARRAY['cybersecurity OT', 'redundansi jaringan', 'video analytics'], 'initial mapping'),
('Pertamina Geothermal Energy', 'Renewable Energy', 'Jawa-Sumatera', 'subsidiary', 24, ARRAY[]::TEXT[], 9800000000, 66, 'prospect', ARRAY['remote monitoring', 'IoT sensor', 'data reliability'], 'initial mapping');

INSERT INTO public.survey_responses (entity_id, respondent_role, demand_score, pain_score, budget_readiness, timeline_months, needs, notes, interview_source)
SELECT id, 'Business stakeholder', 86, 81, 72, 3, ARRAY['Managed connectivity', 'Network monitoring', 'SLA dashboard'], 'Narasumber menilai potensi captive market belum dimanfaatkan maksimal, terutama untuk layanan Gasnet.', 'Pak Riki / Pak Aji context'
FROM public.customer_entities
WHERE entity_name = 'Pertamina Hulu Rokan';

INSERT INTO public.survey_responses (entity_id, respondent_role, demand_score, pain_score, budget_readiness, timeline_months, needs, notes, interview_source)
SELECT id, 'Regional operations', 78, 70, 68, 6, ARRAY['Secure connectivity', 'Outlet analytics', 'Customer data integration'], 'Kebutuhan utama berada di integrasi multi-site dan visibility performa layanan.', 'Initial survey'
FROM public.customer_entities
WHERE entity_name = 'Pertamina Patra Niaga';

INSERT INTO public.ai_market_insights (entity_id, prediction_score, lead_temperature, predicted_need, recommended_offer, next_best_action, confidence, revenue_forecast)
SELECT id, 91, 'hot', 'Managed connectivity + monitoring jaringan lapangan', 'Gasnet Enterprise Connectivity Bundle', 'Prioritaskan executive approach ke unit RO 2 dan siapkan proposal SLA multi-site', 84, 12500000000
FROM public.customer_entities
WHERE entity_name = 'Pertamina Hulu Rokan';

INSERT INTO public.ai_market_insights (entity_id, prediction_score, lead_temperature, predicted_need, recommended_offer, next_best_action, confidence, revenue_forecast)
SELECT id, 83, 'hot', 'Secure branch connectivity dan dashboard outlet', 'PGNCOM Secure Retail Network', 'Mapping outlet prioritas dan tawarkan pilot 30 lokasi', 79, 16400000000
FROM public.customer_entities
WHERE entity_name = 'Pertamina Patra Niaga';

INSERT INTO public.ai_market_insights (entity_id, prediction_score, lead_temperature, predicted_need, recommended_offer, next_best_action, confidence, revenue_forecast)
SELECT id, 76, 'warm', 'IoT telemetry untuk remote site', 'Gasnet Industrial IoT Link', 'Validasi pain point site terpencil dan hitung TCO vs downtime', 72, 7200000000
FROM public.customer_entities
WHERE entity_name = 'Pertamina Geothermal Energy';
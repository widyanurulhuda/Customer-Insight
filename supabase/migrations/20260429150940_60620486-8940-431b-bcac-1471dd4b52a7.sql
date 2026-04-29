DROP POLICY IF EXISTS "Authenticated users can view survey responses" ON public.survey_responses;
DROP POLICY IF EXISTS "Sales analysts and admins can manage survey responses" ON public.survey_responses;

CREATE POLICY "Internal users can access survey responses by role"
ON public.survey_responses
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'viewer'::app_role)
  OR public.has_role(auth.uid(), 'admin'::app_role)
  OR public.has_role(auth.uid(), 'sales'::app_role)
  OR public.has_role(auth.uid(), 'analyst'::app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'viewer'::app_role)
  OR public.has_role(auth.uid(), 'admin'::app_role)
  OR public.has_role(auth.uid(), 'sales'::app_role)
  OR public.has_role(auth.uid(), 'analyst'::app_role)
);

DROP POLICY IF EXISTS "Authenticated users can view AI insights" ON public.ai_market_insights;
DROP POLICY IF EXISTS "Sales analysts and admins can manage AI insights" ON public.ai_market_insights;

CREATE POLICY "PGNCOM Gasnet teams can access AI insights"
ON public.ai_market_insights
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR public.has_role(auth.uid(), 'sales'::app_role)
  OR public.has_role(auth.uid(), 'analyst'::app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR public.has_role(auth.uid(), 'sales'::app_role)
  OR public.has_role(auth.uid(), 'analyst'::app_role)
);

DROP POLICY IF EXISTS "Authenticated users can view customer entities" ON public.customer_entities;
DROP POLICY IF EXISTS "Sales analysts and admins can manage customer entities" ON public.customer_entities;

CREATE POLICY "Internal users can view customer entities by role"
ON public.customer_entities
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'viewer'::app_role)
  OR public.has_role(auth.uid(), 'admin'::app_role)
  OR public.has_role(auth.uid(), 'sales'::app_role)
  OR public.has_role(auth.uid(), 'analyst'::app_role)
);

CREATE POLICY "PGNCOM Gasnet teams can manage customer entities"
ON public.customer_entities
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR public.has_role(auth.uid(), 'sales'::app_role)
  OR public.has_role(auth.uid(), 'analyst'::app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR public.has_role(auth.uid(), 'sales'::app_role)
  OR public.has_role(auth.uid(), 'analyst'::app_role)
);
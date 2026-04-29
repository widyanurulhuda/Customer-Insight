DROP POLICY IF EXISTS "Internal users can access survey responses by role" ON public.survey_responses;

CREATE POLICY "Pertamina Group users can access survey responses"
ON public.survey_responses
FOR ALL
TO authenticated
USING (
  public.has_role(auth.uid(), 'viewer'::app_role)
  OR public.has_role(auth.uid(), 'admin'::app_role)
)
WITH CHECK (
  public.has_role(auth.uid(), 'viewer'::app_role)
  OR public.has_role(auth.uid(), 'admin'::app_role)
);
-- Drop the existing constraint
ALTER TABLE public.human_handoffs 
  DROP CONSTRAINT IF EXISTS human_handoffs_status_check;

-- Add the new constraint that includes 'in_progress'
ALTER TABLE public.human_handoffs 
  ADD CONSTRAINT human_handoffs_status_check 
  CHECK (status IN ('pending', 'in_progress', 'resolved'));

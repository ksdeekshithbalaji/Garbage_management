
-- Create bins table
CREATE TABLE public.bins (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bin_number TEXT NOT NULL UNIQUE,
  max_capacity NUMERIC NOT NULL,
  current_weight NUMERIC NOT NULL DEFAULT 0,
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create thresholds table (single row config)
CREATE TABLE public.thresholds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  min_weight_threshold NUMERIC NOT NULL DEFAULT 50,
  threshold_days INTEGER NOT NULL DEFAULT 7,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create collection_requests table
CREATE TABLE public.collection_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bin_number TEXT NOT NULL,
  waste_types TEXT[] NOT NULL DEFAULT '{}',
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'collected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.bins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thresholds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_requests ENABLE ROW LEVEL SECURITY;

-- Allow all users to read/write (no auth, profile-based access via password)
CREATE POLICY "Anyone can read bins" ON public.bins FOR SELECT USING (true);
CREATE POLICY "Anyone can insert bins" ON public.bins FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update bins" ON public.bins FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete bins" ON public.bins FOR DELETE USING (true);

CREATE POLICY "Anyone can read thresholds" ON public.thresholds FOR SELECT USING (true);
CREATE POLICY "Anyone can insert thresholds" ON public.thresholds FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update thresholds" ON public.thresholds FOR UPDATE USING (true);

CREATE POLICY "Anyone can read requests" ON public.collection_requests FOR SELECT USING (true);
CREATE POLICY "Anyone can insert requests" ON public.collection_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update requests" ON public.collection_requests FOR UPDATE USING (true);

-- Insert default threshold
INSERT INTO public.thresholds (min_weight_threshold, threshold_days) VALUES (50, 7);

-- Timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_requests_updated_at
  BEFORE UPDATE ON public.collection_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_thresholds_updated_at
  BEFORE UPDATE ON public.thresholds
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

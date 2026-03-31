import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

type Threshold = Tables<'thresholds'>;

export default function ThresholdForm() {
  const [threshold, setThreshold] = useState<Threshold | null>(null);
  const [weight, setWeight] = useState('');
  const [days, setDays] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('thresholds').select('*').limit(1).single();
      if (data) {
        setThreshold(data);
        setWeight(String(data.min_weight_threshold));
        setDays(String(data.threshold_days));
      }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    if (!threshold) return;
    setLoading(true);
    const { error } = await supabase.from('thresholds').update({
      min_weight_threshold: parseFloat(weight),
      threshold_days: parseInt(days),
    }).eq('id', threshold.id);
    if (error) toast.error(error.message);
    else toast.success('Thresholds updated!');
    setLoading(false);
  };

  return (
    <div className="glass-card rounded-xl p-5 space-y-4 animate-fade-in">
      <h3 className="font-heading font-semibold text-foreground text-lg">Collection Thresholds</h3>
      <p className="text-xs text-muted-foreground">If a bin exceeds weight or days threshold, a collection alert is triggered.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-muted-foreground text-xs">Min Weight Threshold (kg)</Label>
          <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="bg-muted border-border text-foreground mt-1" />
        </div>
        <div>
          <Label className="text-muted-foreground text-xs">Threshold Days</Label>
          <Input type="number" value={days} onChange={(e) => setDays(e.target.value)} className="bg-muted border-border text-foreground mt-1" />
        </div>
      </div>
      <Button onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save Thresholds'}</Button>
    </div>
  );
}

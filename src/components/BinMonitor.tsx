import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

type Bin = Tables<'bins'>;
type Threshold = Tables<'thresholds'>;

export default function BinMonitor() {
  const [bins, setBins] = useState<Bin[]>([]);
  const [threshold, setThreshold] = useState<Threshold | null>(null);
  const [selectedBin, setSelectedBin] = useState('');
  const [weight, setWeight] = useState('');
  const [days, setDays] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const [b, t] = await Promise.all([
        supabase.from('bins').select('*'),
        supabase.from('thresholds').select('*').limit(1).single(),
      ]);
      if (b.data) setBins(b.data);
      if (t.data) setThreshold(t.data);
    };
    fetch();
    const sub = supabase.channel('bins-monitor').on('postgres_changes', { event: '*', schema: 'public', table: 'bins' }, () => fetch()).subscribe();
    return () => { supabase.removeChannel(sub); };
  }, []);

  const handleCheck = async () => {
    if (!selectedBin) {
      toast.error('Select a bin');
      return;
    }
    if (!weight && !days) {
      toast.error('Enter weight or days');
      return;
    }

    const bin = bins.find((b) => b.bin_number === selectedBin);
    if (!bin || !threshold) return;

    const weightVal = weight ? parseFloat(weight) : 0;
    const daysVal = days ? parseInt(days) : 0;

    const weightExceeded = weightVal > 0 && weightVal >= threshold.min_weight_threshold;
    const daysExceeded = daysVal > 0 && daysVal >= threshold.threshold_days;

    if (weightExceeded || daysExceeded) {
      setLoading(true);
      // Auto-send collection request to driver with bin details
      const { error } = await supabase.from('collection_requests').insert({
        bin_number: bin.bin_number,
        waste_types: ['Threshold Alert'],
        description: `Auto-alert: ${weightExceeded ? `Weight ${weightVal}kg >= ${threshold.min_weight_threshold}kg` : ''}${weightExceeded && daysExceeded ? ' & ' : ''}${daysExceeded ? `Days ${daysVal} >= ${threshold.threshold_days}` : ''} | Location: ${bin.latitude}, ${bin.longitude}`,
        status: 'accepted', // Auto-accepted, goes directly to driver
      });

      // Also update the bin's current weight
      if (weightVal > 0) {
        await supabase.from('bins').update({ current_weight: weightVal }).eq('id', bin.id);
      }

      if (error) toast.error(error.message);
      else {
        toast.success(`Threshold exceeded! Collection request auto-sent to driver for ${bin.bin_number}`);
        setSelectedBin('');
        setWeight('');
        setDays('');
      }
      setLoading(false);
    } else {
      // Just update weight if provided
      if (weightVal > 0) {
        await supabase.from('bins').update({ current_weight: weightVal }).eq('id', bin.id);
        toast.info('Weight updated. Thresholds not exceeded.');
      } else {
        toast.info('Thresholds not exceeded. No alert sent.');
      }
    }
  };

  return (
    <div className="glass-card rounded-xl p-5 space-y-4 animate-fade-in">
      <h3 className="font-heading font-semibold text-foreground text-lg">Bin Monitor</h3>
      <p className="text-xs text-muted-foreground">Enter bin weight/days. If either exceeds threshold, an alert is auto-sent to the driver.</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label className="text-muted-foreground text-xs">Bin Number</Label>
          <select
            value={selectedBin}
            onChange={(e) => setSelectedBin(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-foreground mt-1"
          >
            <option value="">Select bin...</option>
            {bins.map((b) => (
              <option key={b.id} value={b.bin_number}>{b.bin_number}</option>
            ))}
          </select>
        </div>
        <div>
          <Label className="text-muted-foreground text-xs">Current Weight (kg)</Label>
          <Input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 75" className="bg-muted border-border text-foreground mt-1" />
        </div>
        <div>
          <Label className="text-muted-foreground text-xs">Days Since Last Collection</Label>
          <Input type="number" value={days} onChange={(e) => setDays(e.target.value)} placeholder="e.g. 10" className="bg-muted border-border text-foreground mt-1" />
        </div>
      </div>
      {threshold && (
        <p className="text-xs text-muted-foreground">Thresholds: Weight ≥ {threshold.min_weight_threshold} kg | Days ≥ {threshold.threshold_days}</p>
      )}
      <Button onClick={handleCheck} disabled={loading} className="w-full">{loading ? 'Processing...' : 'Check & Submit'}</Button>
    </div>
  );
}

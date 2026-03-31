import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function AddBinForm() {
  const [binNumber, setBinNumber] = useState('');
  const [maxCapacity, setMaxCapacity] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!binNumber.trim() || !maxCapacity || !latitude || !longitude) {
      toast.error('All fields are required');
      return;
    }
    setLoading(true);

    // Check uniqueness of bin number
    const { data: existingBin } = await supabase.from('bins').select('id').eq('bin_number', binNumber.trim()).maybeSingle();
    if (existingBin) {
      toast.error('Bin number already exists!');
      setLoading(false);
      return;
    }

    // Check uniqueness of coordinates
    const { data: existingCoords } = await supabase.from('bins').select('id, bin_number')
      .eq('latitude', parseFloat(latitude))
      .eq('longitude', parseFloat(longitude))
      .maybeSingle();
    if (existingCoords) {
      toast.error(`A bin (${existingCoords.bin_number}) already exists at these coordinates!`);
      setLoading(false);
      return;
    }

    const { error } = await supabase.from('bins').insert({
      bin_number: binNumber.trim(),
      max_capacity: parseFloat(maxCapacity),
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Bin added successfully!');
      setBinNumber(''); setMaxCapacity(''); setLatitude(''); setLongitude('');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-xl p-5 space-y-4 animate-fade-in">
      <h3 className="font-heading font-semibold text-foreground text-lg">Add New Bin</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-muted-foreground text-xs">Bin Number (unique)</Label>
          <Input value={binNumber} onChange={(e) => setBinNumber(e.target.value)} placeholder="e.g. BIN-001" className="bg-muted border-border text-foreground mt-1" />
        </div>
        <div>
          <Label className="text-muted-foreground text-xs">Max Capacity (kg)</Label>
          <Input type="number" value={maxCapacity} onChange={(e) => setMaxCapacity(e.target.value)} placeholder="e.g. 100" className="bg-muted border-border text-foreground mt-1" />
        </div>
        <div>
          <Label className="text-muted-foreground text-xs">Latitude</Label>
          <Input type="number" step="any" value={latitude} onChange={(e) => setLatitude(e.target.value)} placeholder="e.g. 12.9716" className="bg-muted border-border text-foreground mt-1" />
        </div>
        <div>
          <Label className="text-muted-foreground text-xs">Longitude</Label>
          <Input type="number" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="e.g. 77.5946" className="bg-muted border-border text-foreground mt-1" />
        </div>
      </div>
      <Button type="submit" disabled={loading} className="w-full">{loading ? 'Adding...' : 'Add Bin'}</Button>
    </form>
  );
}

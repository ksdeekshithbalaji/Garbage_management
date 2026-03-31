import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Trash2, MapPin } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Bin = Tables<'bins'>;

export default function BinsList() {
  const [bins, setBins] = useState<Bin[]>([]);

  const fetchBins = async () => {
    const { data } = await supabase.from('bins').select('*').order('created_at', { ascending: false });
    if (data) setBins(data);
  };

  useEffect(() => {
    fetchBins();
    const sub = supabase.channel('bins-list').on('postgres_changes', { event: '*', schema: 'public', table: 'bins' }, () => fetchBins()).subscribe();
    return () => { supabase.removeChannel(sub); };
  }, []);

  const deleteBin = async (id: string, binNumber: string) => {
    const { error } = await supabase.from('bins').delete().eq('id', id);
    if (error) toast.error(error.message);
    else toast.success(`Bin ${binNumber} deleted`);
  };

  return (
    <div className="glass-card rounded-xl p-5 animate-fade-in">
      <h3 className="font-heading font-semibold text-foreground text-lg mb-4">All Bins ({bins.length})</h3>
      {bins.length === 0 ? (
        <p className="text-muted-foreground text-sm">No bins added yet.</p>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {bins.map((bin) => (
            <div key={bin.id} className="glossy-surface rounded-lg p-3 flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="font-heading font-semibold text-foreground text-sm">{bin.bin_number}</span>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span>Cap: {bin.max_capacity} kg</span>
                  <span>Wt: {bin.current_weight} kg</span>
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{bin.latitude}, {bin.longitude}</span>
                </div>
              </div>
              <Button size="sm" variant="destructive" onClick={() => deleteBin(bin.id, bin.bin_number)} className="shrink-0 gap-1">
                <Trash2 className="h-3 w-3" /> Delete
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

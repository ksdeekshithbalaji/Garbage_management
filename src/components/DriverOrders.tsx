import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { MapPin, CheckCircle } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Request = Tables<'collection_requests'>;
type Bin = Tables<'bins'>;

export default function DriverOrders() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [bins, setBins] = useState<Bin[]>([]);

  const fetchAll = async () => {
    const [r, b] = await Promise.all([
      supabase.from('collection_requests').select('*').in('status', ['accepted']).order('created_at', { ascending: false }),
      supabase.from('bins').select('*'),
    ]);
    if (r.data) setRequests(r.data);
    if (b.data) setBins(b.data);
  };

  useEffect(() => {
    fetchAll();
    const sub = supabase.channel('driver-orders').on('postgres_changes', { event: '*', schema: 'public', table: 'collection_requests' }, () => fetchAll()).subscribe();
    return () => { supabase.removeChannel(sub); };
  }, []);

  const markCollected = async (id: string) => {
    const { error } = await supabase.from('collection_requests').update({ status: 'collected' }).eq('id', id);
    if (error) toast.error(error.message);
    else toast.success('Marked as collected!');
  };

  const openMap = (binNumber: string) => {
    const bin = bins.find((b) => b.bin_number === binNumber);
    if (!bin) {
      toast.error('Bin coordinates not found');
      return;
    }
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${bin.latitude},${bin.longitude}`, '_blank');
  };

  return (
    <div className="glass-card rounded-xl p-5 animate-fade-in">
      <h3 className="font-heading font-semibold text-foreground text-lg mb-4">Pickup Orders</h3>
      {requests.length === 0 ? (
        <p className="text-muted-foreground text-sm">No orders assigned yet.</p>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {requests.map((r) => (
            <div key={r.id} className="glossy-surface rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-heading font-semibold text-foreground">Bin: {r.bin_number}</span>
                <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">Awaiting Pickup</Badge>
              </div>
              <div className="flex gap-1 flex-wrap">
                {r.waste_types.map((t) => (
                  <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                ))}
              </div>
              {r.description && <p className="text-xs text-muted-foreground">{r.description}</p>}
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openMap(r.bin_number)} className="gap-1">
                  <MapPin className="h-3 w-3" /> Seek Map
                </Button>
                <Button size="sm" onClick={() => markCollected(r.id)} className="gap-1">
                  <CheckCircle className="h-3 w-3" /> Mark Collected
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

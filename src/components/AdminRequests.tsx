import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';
import { Check, X } from 'lucide-react';

type Request = Tables<'collection_requests'>;

export default function AdminRequests() {
  const [requests, setRequests] = useState<Request[]>([]);

  const fetchRequests = async () => {
    const { data } = await supabase.from('collection_requests').select('*').order('created_at', { ascending: false });
    if (data) setRequests(data);
  };

  useEffect(() => {
    fetchRequests();
    const sub = supabase.channel('admin-requests').on('postgres_changes', { event: '*', schema: 'public', table: 'collection_requests' }, () => fetchRequests()).subscribe();
    return () => { supabase.removeChannel(sub); };
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('collection_requests').update({ status }).eq('id', id);
    if (error) toast.error(error.message);
    else toast.success(`Request ${status}`);
  };

  const statusColor = (s: string) => {
    if (s === 'pending') return 'bg-warning/20 text-warning border-warning/30';
    if (s === 'accepted') return 'bg-primary/20 text-primary border-primary/30';
    if (s === 'rejected') return 'bg-destructive/20 text-destructive border-destructive/30';
    return 'bg-success/20 text-success border-success/30';
  };

  return (
    <div className="glass-card rounded-xl p-5 animate-fade-in">
      <h3 className="font-heading font-semibold text-foreground text-lg mb-4">Collection Requests</h3>
      {requests.length === 0 ? (
        <p className="text-muted-foreground text-sm">No requests yet.</p>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {requests.map((r) => (
            <div key={r.id} className="glossy-surface rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-heading font-semibold text-foreground text-sm">Bin: {r.bin_number}</span>
                  <Badge variant="outline" className={statusColor(r.status)}>{r.status}</Badge>
                </div>
                <div className="flex gap-1 mt-1 flex-wrap">
                  {r.waste_types.map((t) => (
                    <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                  ))}
                </div>
                {r.description && <p className="text-xs text-muted-foreground mt-1 truncate">{r.description}</p>}
                <p className="text-xs text-muted-foreground mt-1">{new Date(r.created_at).toLocaleString()}</p>
              </div>
              {r.status === 'pending' && (
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" onClick={() => updateStatus(r.id, 'accepted')} className="gap-1">
                    <Check className="h-3 w-3" /> Accept
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => updateStatus(r.id, 'rejected')} className="gap-1">
                    <X className="h-3 w-3" /> Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

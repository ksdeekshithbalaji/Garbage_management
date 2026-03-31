import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Trash2, Clock, CheckCircle, AlertTriangle, Package } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Bin = Tables<'bins'>;
type Request = Tables<'collection_requests'>;

export default function Dashboard() {
  const [bins, setBins] = useState<Bin[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [b, r] = await Promise.all([
        supabase.from('bins').select('*'),
        supabase.from('collection_requests').select('*'),
      ]);
      if (b.data) setBins(b.data);
      if (r.data) setRequests(r.data);
    };
    fetchData();

    const binSub = supabase.channel('bins-dash').on('postgres_changes', { event: '*', schema: 'public', table: 'bins' }, () => fetchData()).subscribe();
    const reqSub = supabase.channel('requests-dash').on('postgres_changes', { event: '*', schema: 'public', table: 'collection_requests' }, () => fetchData()).subscribe();
    return () => { supabase.removeChannel(binSub); supabase.removeChannel(reqSub); };
  }, []);

  const pending = requests.filter((r) => r.status === 'pending').length;
  const accepted = requests.filter((r) => r.status === 'accepted').length;
  const collected = requests.filter((r) => r.status === 'collected').length;
  const totalWeight = bins.reduce((a, b) => a + (b.current_weight || 0), 0);

  const stats = [
    { label: 'Total Bins', value: bins.length, icon: Package, color: 'text-primary' },
    { label: 'Pending Requests', value: pending, icon: Clock, color: 'text-warning' },
    { label: 'Awaiting Pickup', value: accepted, icon: AlertTriangle, color: 'text-accent-foreground' },
    { label: 'Collected', value: collected, icon: CheckCircle, color: 'text-success' },
    { label: 'Total Waste (kg)', value: totalWeight.toFixed(1), icon: Trash2, color: 'text-primary' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className="glass-card rounded-xl p-4 animate-fade-in">
            <Icon className={`h-5 w-5 ${s.color} mb-2`} />
            <p className="text-2xl font-heading font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        );
      })}
    </div>
  );
}

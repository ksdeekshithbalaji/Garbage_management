import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Trash2, Shield, User, Truck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const profiles = [
  { id: 'admin' as const, label: 'Admin', icon: Shield, password: 'admin123', desc: 'Manage bins & approve requests' },
  { id: 'user' as const, label: 'User', icon: User, password: null, desc: 'Submit collection requests' },
  { id: 'driver' as const, label: 'Waste Collector', icon: Truck, password: 'driver123', desc: 'Collect & manage pickups' },
];

export default function ProfileSelect() {
  const setProfile = useAppStore((s) => s.setProfile);
  const [selected, setSelected] = useState<string | null>(null);
  const [password, setPassword] = useState('');

  const handleEnter = (id: 'admin' | 'user' | 'driver') => {
    const p = profiles.find((x) => x.id === id)!;
    if (p.password && password !== p.password) {
      toast.error('Incorrect password');
      return;
    }
    setProfile(id);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="mb-10 text-center animate-fade-in">
        <div className="flex items-center justify-center gap-3 mb-3">
          <Trash2 className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-heading font-bold text-gradient">EcoTrack</h1>
        </div>
        <p className="text-muted-foreground text-sm">Smart Waste Management System</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl w-full animate-fade-in">
        {profiles.map((p) => {
          const Icon = p.icon;
          const isSelected = selected === p.id;
          return (
            <div
              key={p.id}
              className={`glass-card rounded-xl p-6 cursor-pointer transition-all duration-200 hover:glow-purple ${isSelected ? 'glow-purple ring-1 ring-primary' : ''}`}
              onClick={() => {
                setSelected(p.id);
                setPassword('');
                if (!p.password) handleEnter(p.id);
              }}
            >
              <div className="flex flex-col items-center text-center gap-3">
                <div className="p-3 rounded-lg bg-accent">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <h2 className="font-heading font-semibold text-foreground">{p.label}</h2>
                <p className="text-xs text-muted-foreground">{p.desc}</p>

                {isSelected && p.password && (
                  <div className="w-full mt-2 space-y-2" onClick={(e) => e.stopPropagation()}>
                    <Input
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleEnter(p.id)}
                      className="bg-muted border-border text-foreground"
                    />
                    <Button className="w-full" size="sm" onClick={() => handleEnter(p.id)}>
                      Enter
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

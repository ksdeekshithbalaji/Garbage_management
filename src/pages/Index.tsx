import { useAppStore } from '@/lib/store';
import ProfileSelect from '@/components/ProfileSelect';
import Dashboard from '@/components/Dashboard';
import AddBinForm from '@/components/AddBinForm';
import ThresholdForm from '@/components/ThresholdForm';
import BinsList from '@/components/BinsList';
import BinMonitor from '@/components/BinMonitor';
import AdminRequests from '@/components/AdminRequests';
import UserRequestForm from '@/components/UserRequestForm';
import DriverOrders from '@/components/DriverOrders';
import { Button } from '@/components/ui/button';
import { LogOut, Trash2 } from 'lucide-react';

export default function Index() {
  const profile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);

  if (!profile) return <ProfileSelect />;

  const labels = { admin: 'Admin', user: 'User', driver: 'Waste Collector' };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass-card border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Trash2 className="h-5 w-5 text-primary" />
          <span className="font-heading font-bold text-gradient text-lg">EcoTrack</span>
          <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">/ {labels[profile]}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setProfile(null)} className="text-muted-foreground gap-1">
          <LogOut className="h-4 w-4" /> Switch Profile
        </Button>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <Dashboard />

        {profile === 'admin' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AddBinForm />
              <ThresholdForm />
            </div>
            <BinMonitor />
            <BinsList />
            <AdminRequests />
          </>
        )}

        {profile === 'user' && <UserRequestForm />}

        {profile === 'driver' && <DriverOrders />}
      </main>
    </div>
  );
}

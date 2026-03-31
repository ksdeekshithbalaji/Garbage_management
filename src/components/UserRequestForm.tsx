import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const WASTE_CATEGORIES = {
  biodegradable: ['Wet Waste', 'Food Waste', 'Garden Waste'],
  'non-biodegradable': ['Dry Waste', 'Plastic', 'Metal', 'Glass'],
  hazardous: ['Biohazard', 'Chemical', 'E-Waste'],
};

type Category = keyof typeof WASTE_CATEGORIES;

export default function UserRequestForm() {
  const [binNumber, setBinNumber] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [bins, setBins] = useState<string[]>([]);

  useEffect(() => {
    supabase.from('bins').select('bin_number').then(({ data }) => {
      if (data) setBins(data.map((b) => b.bin_number));
    });
  }, []);

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const selectCategory = (cat: Category) => {
    if (selectedCategory && selectedCategory !== cat) {
      // Switching category: clear types from the opposite biodegradable/non-bio
      if (
        (cat === 'biodegradable' && selectedCategory === 'non-biodegradable') ||
        (cat === 'non-biodegradable' && selectedCategory === 'biodegradable')
      ) {
        setSelectedTypes([]);
      }
    }
    setSelectedCategory(cat);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!binNumber.trim() || selectedTypes.length === 0) {
      toast.error('Please enter bin number and select at least one waste type');
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('collection_requests').insert({
      bin_number: binNumber.trim(),
      waste_types: selectedTypes,
      description: description.trim() || null,
    });
    if (error) toast.error(error.message);
    else {
      toast.success('Request submitted! Waiting for admin approval.');
      setBinNumber(''); setSelectedTypes([]); setDescription(''); setSelectedCategory(null);
    }
    setLoading(false);
  };

  // Determine which categories are disabled
  const isCategoryDisabled = (cat: Category) => {
    if (!selectedCategory) return false;
    if (cat === 'biodegradable' && selectedCategory === 'non-biodegradable') return true;
    if (cat === 'non-biodegradable' && selectedCategory === 'biodegradable') return true;
    return false;
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-xl p-5 space-y-5 animate-fade-in">
      <h3 className="font-heading font-semibold text-foreground text-lg">Request Garbage Collection</h3>

      <div>
        <Label className="text-muted-foreground text-xs">Bin Number</Label>
        <Input
          value={binNumber}
          onChange={(e) => setBinNumber(e.target.value)}
          placeholder="Enter bin number"
          list="bin-list"
          className="bg-muted border-border text-foreground mt-1"
        />
        <datalist id="bin-list">
          {bins.map((b) => <option key={b} value={b} />)}
        </datalist>
      </div>

      <div>
        <Label className="text-muted-foreground text-xs mb-2 block">Waste Type</Label>
        <div className="space-y-3">
          {(Object.keys(WASTE_CATEGORIES) as Category[]).map((cat) => {
            const disabled = isCategoryDisabled(cat);
            return (
              <div key={cat}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => selectCategory(cat)}
                  className={`text-sm font-heading font-medium capitalize px-3 py-1 rounded-md transition-all ${
                    selectedCategory === cat
                      ? 'bg-primary text-primary-foreground'
                      : disabled
                      ? 'bg-muted text-muted-foreground opacity-40 cursor-not-allowed'
                      : 'bg-secondary text-secondary-foreground hover:bg-accent'
                  }`}
                >
                  {cat}
                </button>
                {selectedCategory === cat && (
                  <div className="flex flex-wrap gap-2 mt-2 ml-2">
                    {WASTE_CATEGORIES[cat].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleType(type)}
                        className={`text-xs px-3 py-1.5 rounded-full transition-all border ${
                          selectedTypes.includes(type)
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-muted text-muted-foreground border-border hover:border-primary/50'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <Label className="text-muted-foreground text-xs">Description</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the waste..."
          className="bg-muted border-border text-foreground mt-1"
          rows={3}
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Submitting...' : 'Submit Request'}
      </Button>
    </form>
  );
}

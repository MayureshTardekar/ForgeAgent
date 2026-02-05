import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useDomainWhitelist } from '@/hooks/useDomainWhitelist';
import { Globe, Loader2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface DomainWhitelistProps {
  botId: string;
}

export function DomainWhitelist({ botId }: DomainWhitelistProps) {
  const [newDomain, setNewDomain] = useState('');
  const { domains, isLoading, addDomain, removeDomain } = useDomainWhitelist(botId);

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;
    
    // Basic validation
    let domain = newDomain.trim();
    try {
      if (!domain.startsWith('http')) {
        domain = `https://${domain}`;
      }
      const url = new URL(domain);
      // Clean domain only
      addDomain.mutate(url.hostname);
      setNewDomain('');
    } catch {
      // Fallback for simple domain strings
      addDomain.mutate(newDomain);
      setNewDomain('');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="h-5 w-5" />
          Domain Whitelist
        </CardTitle>
        <CardDescription>
          Restrict which websites can embed your chatbot
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleAddDomain} className="flex gap-2">
          <Input
            placeholder="example.com"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            disabled={addDomain.isPending}
          />
          <Button type="submit" size="sm" disabled={addDomain.isPending || !newDomain.trim()}>
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </form>

        <div className="space-y-2">
          {isLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : domains.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-lg bg-muted/50">
              No domains whitelisted. The widget will work on any domain.
            </div>
          ) : (
            domains.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2 rounded-lg border bg-card hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{item.domain}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => removeDomain.mutate(item.id)}
                  disabled={removeDomain.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

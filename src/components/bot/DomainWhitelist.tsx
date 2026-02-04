import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export function DomainWhitelist() {
  const [domains, setDomains] = useState<string[]>(['example.com']);
  const [newDomain, setNewDomain] = useState('');

  const addDomain = () => {
    if (newDomain && !domains.includes(newDomain)) {
      setDomains([...domains, newDomain]);
      setNewDomain('');
    }
  };

  const removeDomain = (domain: string) => {
    setDomains(domains.filter((d) => d !== domain));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Allowed Domains</CardTitle>
        <CardDescription>
          Restrict where your chatbot can be embedded
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="example.com"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addDomain()}
          />
          <Button onClick={addDomain} size="icon">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-2">
          {domains.map((domain) => (
            <div
              key={domain}
              className="flex items-center justify-between p-2 rounded-md border bg-muted/50"
            >
              <span className="text-sm font-mono">{domain}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeDomain(domain)}
                className="hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {domains.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-2">
              No domains whitelisted (allowed everywhere)
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

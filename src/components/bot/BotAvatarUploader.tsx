import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Bot, ImagePlus, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

interface BotAvatarUploaderProps {
  currentAvatar?: string;
  onAvatarChange?: (avatarUrl: string) => void;
  isSaving?: boolean;
}

export function BotAvatarUploader({ 
  currentAvatar, 
  onAvatarChange,
  isSaving 
}: BotAvatarUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string>(currentAvatar || '');
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewUrl(result);
        onAvatarChange?.(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      setPreviewUrl(urlInput);
      onAvatarChange?.(urlInput);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImagePlus className="h-5 w-5" />
          Bot Avatar
        </CardTitle>
        <CardDescription>
          Customize the avatar that appears in the chat widget. 
          Match it with your website's branding or favicon.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Avatar Preview */}
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20 border-2 border-border">
            <AvatarImage src={previewUrl} alt="Agent avatar" />
            <AvatarFallback className="bg-primary text-primary-foreground">
              <Bot className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-sm font-medium">Current Avatar</p>
            <p className="text-xs text-muted-foreground">
              This icon will appear in the chat widget header and messages
            </p>
          </div>
        </div>

        {/* Upload Option */}
        <div className="space-y-3">
          <Label>Upload Image</Label>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSaving}
            >
              <Upload className="mr-2 h-4 w-4" />
              Choose File
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Recommended: Square image, at least 64x64 pixels
          </p>
        </div>

        {/* URL Option */}
        <div className="space-y-3">
          <Label>Or paste image URL</Label>
          <div className="flex gap-2">
            <Input
              placeholder="https://example.com/avatar.png"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
            />
            <Button 
              type="button" 
              variant="secondary"
              onClick={handleUrlSubmit}
              disabled={!urlInput.trim() || isSaving}
            >
              Apply
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Use your website's favicon or logo URL
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

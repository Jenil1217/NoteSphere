'use client';
import { useState } from 'react';
import { useNotes } from '@/hooks/use-notes';
import { Note } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LockKeyhole, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LockScreenProps {
  note: Note;
}

export function LockScreen({ note }: LockScreenProps) {
  const { decryptNote } = useNotes();
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Password cannot be empty.');
      return;
    }
    setIsLoading(true);
    setError('');
    const success = await decryptNote(note.id, password);
    if (!success) {
      setError('Incorrect password. Please try again.');
       toast({
        title: 'Decryption Failed',
        description: 'The password you entered is incorrect.',
        variant: 'destructive',
      });
    }
    setIsLoading(false);
    setPassword('');
  };

  return (
    <div className="flex h-full items-center justify-center bg-background/80 p-4">
      <Card className="w-full max-w-sm shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <LockKeyhole className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="mt-4">Note Locked</CardTitle>
          <CardDescription>
            This note is password protected. Enter the password to view its content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                aria-label="Password for encrypted note"
              />
               {error && (
                <p className="flex items-center gap-1.5 text-sm text-destructive">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Unlocking...' : 'Unlock Note'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

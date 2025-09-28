'use client';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useNotes } from '@/hooks/use-notes';
import { Note } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Lock, Unlock } from 'lucide-react';

interface PasswordDialogProps {
  note: Note;
}

export function PasswordDialog({ note }: PasswordDialogProps) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { encryptNote, removeEncryption } = useNotes();
  const { toast } = useToast();

  const handleEncrypt = async () => {
    if (password !== confirmPassword) {
      toast({ title: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    if (password.length < 4) {
      toast({ title: 'Password must be at least 4 characters long', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    await encryptNote(note.id, password);
    setIsLoading(false);
    toast({ title: 'Note Encrypted', description: 'Your note is now password protected.' });
    setOpen(false);
    setPassword('');
    setConfirmPassword('');
  };

  const handleRemoveEncryption = async () => {
    if (!password) {
        toast({ title: 'Password required', description: 'Enter the current password to remove encryption.', variant: 'destructive' });
        return;
    }
    setIsLoading(true);
    const success = await removeEncryption(note.id, password);
    if(success) {
        toast({ title: 'Encryption Removed', description: 'Your note is no longer password protected.' });
        setOpen(false);
    } else {
        toast({ title: 'Incorrect Password', variant: 'destructive' });
    }
    setIsLoading(false);
    setPassword('');
    setConfirmPassword('');
  };

  const isEncrypted = note.isEncrypted;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={isEncrypted ? "destructive" : "secondary"} className="w-full">
            {isEncrypted ? <Unlock className="mr-2 h-4 w-4" /> : <Lock className="mr-2 h-4 w-4" />}
            {isEncrypted ? 'Manage Encryption' : 'Encrypt Note'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEncrypted ? 'Manage Encryption' : 'Set Password'}</DialogTitle>
          <DialogDescription>
            {isEncrypted 
              ? 'Enter the current password to remove encryption.' 
              : 'Set a password to encrypt this note. You will need this password to view or edit it later.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="password" className="text-right">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="col-span-3"
            />
          </div>
          {!isEncrypted && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="confirm-password" className="text-right">
                Confirm
              </Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="col-span-3"
              />
            </div>
          )}
        </div>
        <DialogFooter>
          {isEncrypted ? (
            <Button variant="destructive" onClick={handleRemoveEncryption} disabled={isLoading}>
              {isLoading ? 'Removing...' : 'Remove Encryption'}
            </Button>
          ) : (
            <Button type="submit" onClick={handleEncrypt} disabled={isLoading}>
              {isLoading ? 'Encrypting...' : 'Encrypt Note'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

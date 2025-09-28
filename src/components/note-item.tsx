'use client';

import { useNotes } from '@/hooks/use-notes';
import { Note } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Pin, Lock, Trash2, PinOff } from 'lucide-react';
import { Button } from './ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { formatDistanceToNow } from 'date-fns';

interface NoteItemProps {
  note: Note;
}

export function NoteItem({ note }: NoteItemProps) {
  const { activeNoteId, selectNote, deleteNote, togglePin } = useNotes();
  const isActive = activeNoteId === note.id;

  const handleSelectNote = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Stop propagation to prevent card click when clicking a button
    e.stopPropagation();
    selectNote(note.id);
  };
  
  const handleDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    deleteNote(note.id);
  };
  
  const handleTogglePin = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    togglePin(note.id);
  };

  const plainTextContent = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
  }
  
  const summary = note.isEncrypted ? 'This note is encrypted.' : (plainTextContent(note.content).substring(0, 80) || 'No content');

  return (
    <TooltipProvider delayDuration={300}>
        <button
        onClick={() => selectNote(note.id)}
        className={cn(
            'group w-full rounded-lg border p-3 text-left transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            isActive ? 'border-primary bg-primary/10' : 'bg-card hover:bg-accent/50'
        )}
        >
        <div className="flex items-start justify-between gap-2">
            <h3 className="truncate font-semibold text-foreground group-data-[collapsible=icon]:hidden">
            {note.title}
            </h3>
            <div className="flex shrink-0 items-center gap-1">
                {note.isPinned && (
                    <Pin className="h-4 w-4 text-accent-foreground/80" />
                )}
                {note.isEncrypted && (
                    <Lock className="h-4 w-4 text-muted-foreground" />
                )}
            </div>
        </div>
        <p className="mt-1 truncate text-sm text-muted-foreground group-data-[collapsible=icon]:hidden">
            {summary}
        </p>
        <div className="mt-2 flex items-center justify-between group-data-[collapsible=icon]:hidden">
            <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
            </p>
            <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleTogglePin}>
                    {note.isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                    </Button>
                </TooltipTrigger>
                <TooltipContent side="top">
                    <p>{note.isPinned ? 'Unpin note' : 'Pin note'}</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive" onClick={handleDelete}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent side="top">
                    <p>Delete note</p>
                </TooltipContent>
            </Tooltip>
            </div>
        </div>
        </button>
    </TooltipProvider>
  );
}

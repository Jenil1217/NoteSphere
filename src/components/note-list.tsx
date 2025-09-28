'use client';
import { useNotes } from '@/hooks/use-notes';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { NoteItem } from './note-item';
import { ScrollArea } from './ui/scroll-area';
import { PlusCircle, Search } from 'lucide-react';
import { useMemo } from 'react';

export function NoteList() {
  const { notes, addNote, searchTerm, setSearchTerm } = useNotes();

  const filteredAndSortedNotes = useMemo(() => {
    return notes
      .filter(
        note =>
          note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          note.content.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, searchTerm]);

  return (
    <div className="flex h-full flex-col p-2 pt-0">
      <div className="flex flex-col gap-2 p-2 pt-0">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search notes..."
            className="w-full rounded-lg bg-background pl-8"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            suppressHydrationWarning
          />
        </div>
        <Button onClick={addNote} className="w-full">
          <PlusCircle className="mr-2 h-4 w-4" /> New Note
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-1 p-2">
          {filteredAndSortedNotes.length > 0 ? (
            filteredAndSortedNotes.map(note => <NoteItem key={note.id} note={note} />)
          ) : (
            <div className="p-4 text-center text-sm text-muted-foreground group-data-[collapsible=icon]:hidden">
              {searchTerm ? 'No notes found.' : 'No notes yet. Create one!'}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

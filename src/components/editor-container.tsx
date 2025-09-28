'use client';
import { useNotes } from '@/hooks/use-notes';
import { Editor } from './editor';
import { NoNoteSelected } from './no-note-selected';
import { LockScreen } from './lock-screen';
import { Skeleton } from './ui/skeleton';
import { useEffect, useState } from 'react';

export function EditorContainer() {
  const { getActiveNote, decryptedContent } = useNotes();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const activeNote = getActiveNote();

  if (!isClient) {
    return (
        <div className="flex h-full flex-col">
            <div className="p-4 border-b">
                <Skeleton className="h-8 w-1/2" />
            </div>
            <div className="p-4 flex-1">
                <Skeleton className="h-6 w-full mb-4" />
                <Skeleton className="h-6 w-3/4" />
            </div>
        </div>
    )
  }

  if (!activeNote) {
    return <NoNoteSelected />;
  }

  const isDecrypted = decryptedContent.has(activeNote.id);

  if (activeNote.isEncrypted && !isDecrypted) {
    return <LockScreen note={activeNote} />;
  }

  const content = isDecrypted ? decryptedContent.get(activeNote.id)! : activeNote.content;

  return <Editor key={activeNote.id} note={activeNote} initialContent={content} />;
}

'use client';
import { useRef, useEffect, useState, useMemo } from 'react';
import { Note } from '@/lib/types';
import { useNotes } from '@/hooks/use-notes';
import { Input } from './ui/input';
import { Toolbar } from './toolbar';
import { ScrollArea } from './ui/scroll-area';
import { AiPanel } from './ai-panel';
import { debounce } from '@/lib/utils';
import { Separator } from './ui/separator';

interface EditorProps {
  note: Note;
  initialContent: string;
}

export function Editor({ note, initialContent }: EditorProps) {
  const { updateNote } = useNotes();
  const editorRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(note.title);

  const debouncedUpdateNote = useMemo(() =>
    debounce((updates: Partial<Note>) => {
      updateNote(note.id, updates);
    }, 500),
    [note.id, updateNote]
  );
  
  useEffect(() => {
    setTitle(note.title);
    if (editorRef.current) {
        if(editorRef.current.innerHTML !== initialContent) {
           editorRef.current.innerHTML = initialContent;
        }
    }
  }, [note.id, note.title, initialContent]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    debouncedUpdateNote({ title: e.target.value });
  };
  
  const handleContentChange = () => {
    if (editorRef.current) {
      debouncedUpdateNote({ content: editorRef.current.innerHTML });
    }
  };

  return (
    <div className="flex h-full max-h-screen">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex-shrink-0 border-b p-4">
          <Input
            value={title}
            onChange={handleTitleChange}
            placeholder="Note Title"
            className="border-none text-2xl font-bold !ring-0 focus-visible:!ring-0"
          />
        </header>
        <div className="flex-shrink-0 border-b">
            <Toolbar editorRef={editorRef} />
        </div>
        <ScrollArea className="flex-1">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleContentChange}
            className="prose p-6 h-full focus:outline-none"
            aria-label="Note content"
          />
        </ScrollArea>
      </div>
      <aside className="w-80 border-l bg-sidebar">
          <AiPanel note={note} editorRef={editorRef} />
      </aside>
    </div>
  );
}

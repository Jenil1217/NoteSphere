'use client';
import { NotesProvider } from '@/contexts/notes-provider';
import { NotesAppLayout } from '@/components/notes-app-layout';

export default function Home() {
  return (
    <NotesProvider>
      <NotesAppLayout />
    </NotesProvider>
  );
}

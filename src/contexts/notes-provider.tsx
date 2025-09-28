'use client';

import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { Note } from '@/lib/types';
import { encrypt, decrypt } from '@/lib/crypto';

export interface NotesContextType {
  notes: Note[];
  activeNoteId: string | null;
  searchTerm: string;
  decryptedContent: Map<string, string>;
  addNote: () => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (id: string | null) => void;
  togglePin: (id: string) => void;
  setSearchTerm: (term: string) => void;
  encryptNote: (id: string, password: string) => Promise<void>;
  decryptNote: (id: string, password: string) => Promise<boolean>;
  removeEncryption: (id: string, password: string) => Promise<boolean>;
  getActiveNote: () => Note | undefined;
}

export const NotesContext = createContext<NotesContextType | null>(null);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [decryptedContent, setDecryptedContent] = useState<Map<string, string>>(new Map());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedNotes = localStorage.getItem('notesphere-notes');
      if (storedNotes) {
        setNotes(JSON.parse(storedNotes));
      }
    } catch (error) {
      console.error('Failed to load notes from localStorage', error);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem('notesphere-notes', JSON.stringify(notes));
      } catch (error) {
        console.error('Failed to save notes to localStorage', error);
      }
    }
  }, [notes, isLoaded]);

  const addNote = useCallback(() => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: 'Untitled Note',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isPinned: false,
      isEncrypted: false,
    };
    setNotes(prev => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    setNotes(prev =>
      prev.map(note =>
        note.id === id ? { ...note, ...updates, updatedAt: Date.now() } : note
      )
    );
     if (updates.content !== undefined && decryptedContent.has(id)) {
      setDecryptedContent(prev => new Map(prev).set(id, updates.content as string));
    }
  }, [decryptedContent]);

  const deleteNote = useCallback((id: string) => {
    setNotes(prev => prev.filter(note => note.id !== id));
    if (activeNoteId === id) {
      setActiveNoteId(null);
    }
    if (decryptedContent.has(id)) {
        setDecryptedContent(prev => {
            const newMap = new Map(prev);
            newMap.delete(id);
            return newMap;
        });
    }
  }, [activeNoteId, decryptedContent]);

  const selectNote = useCallback((id: string | null) => {
    setActiveNoteId(id);
  }, []);

  const togglePin = useCallback((id: string) => {
    setNotes(prev =>
      prev.map(note =>
        note.id === id ? { ...note, isPinned: !note.isPinned } : note
      )
    );
  }, []);

  const getActiveNote = useCallback(() => {
    return notes.find(note => note.id === activeNoteId);
  }, [notes, activeNoteId]);

  const encryptNote = useCallback(async (id: string, password: string) => {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    const contentToEncrypt = decryptedContent.get(id) ?? note.content;
    const { encrypted, iv, salt } = await encrypt(contentToEncrypt, password);
    
    updateNote(id, {
        content: encrypted,
        isEncrypted: true,
        iv,
        salt,
    });
    
    // Remove from decrypted cache
    if (decryptedContent.has(id)) {
        setDecryptedContent(prev => {
            const newMap = new Map(prev);
            newMap.delete(id);
            return newMap;
        });
    }
  }, [notes, updateNote, decryptedContent]);
  
  const decryptNote = useCallback(async (id: string, password: string) => {
    const note = notes.find(n => n.id === id);
    if (!note || !note.isEncrypted || !note.iv || !note.salt) return false;
    
    try {
        const decrypted = await decrypt(note.content, password, note.iv, note.salt);
        setDecryptedContent(prev => new Map(prev).set(id, decrypted));
        return true;
    } catch (error) {
        console.error("Decryption failed", error);
        return false;
    }
  }, [notes]);

  const removeEncryption = useCallback(async (id: string, password: string) => {
    const note = notes.find(n => n.id === id);
    if (!note || !note.isEncrypted || !note.iv || !note.salt) return false;

    try {
        const decrypted = await decrypt(note.content, password, note.iv, note.salt);
        updateNote(id, {
            content: decrypted,
            isEncrypted: false,
            iv: undefined,
            salt: undefined,
        });
        // No need to keep it in decrypted cache anymore as it's now permanently decrypted
        if (decryptedContent.has(id)) {
            setDecryptedContent(prev => {
                const newMap = new Map(prev);
                newMap.delete(id);
                return newMap;
            });
        }
        return true;
    } catch (error) {
        console.error("Decryption failed during removal", error);
        return false;
    }
}, [notes, updateNote, decryptedContent]);

  const contextValue = useMemo(() => ({
    notes,
    activeNoteId,
    searchTerm,
    decryptedContent,
    addNote,
    updateNote,
    deleteNote,
    selectNote,
    togglePin,
    setSearchTerm,
    encryptNote,
    decryptNote,
    removeEncryption,
    getActiveNote,
  }), [notes, activeNoteId, searchTerm, decryptedContent, addNote, updateNote, deleteNote, selectNote, togglePin, setSearchTerm, encryptNote, decryptNote, removeEncryption, getActiveNote]);

  return (
    <NotesContext.Provider value={contextValue}>
      {children}
    </NotesContext.Provider>
  );
}

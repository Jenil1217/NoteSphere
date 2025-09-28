export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  isPinned: boolean;
  isEncrypted: boolean;
  iv?: string; // base64 encoded
  salt?: string; // base64 encoded
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export type GrammarError = string;

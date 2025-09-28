'use client';
import { useState } from 'react';
import { Note, GlossaryTerm, GrammarError } from '@/lib/types';
import { summarizeNote } from '@/ai/flows/ai-summarization-flow';
import { suggestTags } from '@/ai/flows/ai-tag-suggestions';
import { autoGlossaryHighlighting } from '@/ai/flows/auto-glossary-highlighting';
import { grammarCheck } from '@/ai/flows/grammar-checking';
import { Button } from './ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { Loader2, Wand2, Tags, BookText, SpellCheck, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNotes } from '@/hooks/use-notes';
import { PasswordDialog } from './password-dialog';

interface AiPanelProps {
  note: Note;
  editorRef: React.RefObject<HTMLDivElement>;
}

export function AiPanel({ note, editorRef }: AiPanelProps) {
  const [summary, setSummary] = useState('');
  const [tags, setTags] =useState<string[]>([]);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>([]);
  const [grammar, setGrammar] = useState<{ correctedText: string, errors: GrammarError[] } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();
  const { updateNote, getActiveNote } = useNotes();
  
  const handleAIFeature = async (
    feature: 'summary' | 'tags' | 'glossary' | 'grammar'
  ) => {
    const content = editorRef.current?.textContent;
    if (!content) {
      toast({
        title: 'Content is empty',
        description: 'Write some content in the note to use AI features.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(feature);
    try {
      switch (feature) {
        case 'summary':
          const summaryRes = await summarizeNote({ noteContent: content });
          setSummary(summaryRes.summary);
          break;
        case 'tags':
          const tagsRes = await suggestTags({ noteContent: content });
          setTags(tagsRes.tags);
          break;
        case 'glossary':
            const glossaryRes = await autoGlossaryHighlighting({ noteContent: content });
            const uniqueGlossary = Array.from(new Map(glossaryRes.map(item => [item.term.toLowerCase(), item])).values());
            setGlossary(uniqueGlossary);
            break;
        case 'grammar':
            const grammarRes = await grammarCheck({ text: content });
            setGrammar(grammarRes);
            break;
      }
    } catch (error) {
      console.error(`Error with AI ${feature}:`, error);
      toast({
        title: 'AI Feature Error',
        description: `Could not generate ${feature}. Please try again.`,
        variant: 'destructive',
      });
    } finally {
      setLoading(null);
    }
  };

  const applyCorrectedText = () => {
    if (grammar?.correctedText && editorRef.current) {
        const plainText = grammar.correctedText;
        const htmlText = plainText.replace(/\n/g, '<br>');
        editorRef.current.innerHTML = htmlText;
        updateNote(note.id, { content: htmlText });
        toast({ title: 'Grammar corrections applied.' });
    }
  };

  const activeNote = getActiveNote();

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-primary" />
            AI Assistant
        </h2>
        
        <div className="space-y-2">
            <PasswordDialog note={note} />
        </div>

        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="summary">
                <AccordionTrigger onClick={() => !summary && handleAIFeature('summary')}>
                    <span className="flex items-center gap-2"><BookText className="h-4 w-4" /> Summarize</span>
                </AccordionTrigger>
                <AccordionContent className="p-2 text-sm text-muted-foreground">
                    {loading === 'summary' && <Loader2 className="h-4 w-4 animate-spin" />}
                    {summary ? <p>{summary}</p> : <p>Click to generate a summary.</p>}
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="tags">
                <AccordionTrigger onClick={() => tags.length === 0 && handleAIFeature('tags')}>
                    <span className="flex items-center gap-2"><Tags className="h-4 w-4" /> Suggest Tags</span>
                </AccordionTrigger>
                <AccordionContent className="p-2">
                    {loading === 'tags' && <Loader2 className="h-4 w-4 animate-spin" />}
                    <div className="flex flex-wrap gap-2">
                        {tags.length > 0 ? tags.map(tag => (
                            <Badge key={tag} variant="secondary">{tag}</Badge>
                        )) : <p className="text-sm text-muted-foreground">Click to suggest tags.</p>}
                    </div>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="glossary">
                <AccordionTrigger onClick={() => glossary.length === 0 && handleAIFeature('glossary')}>
                    <span className="flex items-center gap-2"><BookText className="h-4 w-4" /> Auto Glossary</span>
                </AccordionTrigger>
                <AccordionContent className="p-2 space-y-2">
                    {loading === 'glossary' && <Loader2 className="h-4 w-4 animate-spin" />}
                     {glossary.length > 0 ? glossary.map(item => (
                        <div key={item.term} className="text-sm">
                           <p><strong className="font-medium text-foreground">{item.term}:</strong> <span className="text-muted-foreground">{item.definition}</span></p>
                        </div>
                    )) : <p className="text-sm text-muted-foreground">Click to find key terms.</p>}
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="grammar">
                <AccordionTrigger onClick={() => !grammar && handleAIFeature('grammar')}>
                    <span className="flex items-center gap-2"><SpellCheck className="h-4 w-4" /> Grammar Check</span>
                </AccordionTrigger>
                <AccordionContent className="p-2 space-y-4">
                    {loading === 'grammar' && <Loader2 className="h-4 w-4 animate-spin" />}
                    {grammar ? (
                        grammar.errors.length > 0 ? (
                            <>
                                <p className="text-sm font-medium">Found {grammar.errors.length} potential issue(s):</p>
                                <ul className="space-y-2 list-disc list-inside text-sm text-muted-foreground">
                                    {grammar.errors.map((error, i) => <li key={i}>{error}</li>)}
                                </ul>
                                <Button size="sm" onClick={applyCorrectedText}>Apply All Corrections</Button>
                            </>
                        ) : <p className="text-sm text-green-600">Looks good! No grammar issues found.</p>
                    ) : <p className="text-sm text-muted-foreground">Click to check grammar.</p>}
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </div>
    </ScrollArea>
  );
}

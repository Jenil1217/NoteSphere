'use client';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading,
} from 'lucide-react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

interface ToolbarProps {
  editorRef: React.RefObject<HTMLDivElement>;
}

export function Toolbar({ editorRef }: ToolbarProps) {
  const applyFormat = (command: string) => {
    document.execCommand(command, false);
    editorRef.current?.focus();
  };

  const applyFontSize = (size: string) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const selectedText = range.toString();

    if (!selectedText) {
        // If no text is selected, we can't wrap it.
        // A more advanced editor would handle this, but for now we require selection.
        return;
    }

    const span = document.createElement('span');
    span.style.fontSize = size;
    
    // This is a simplified approach. It might not handle complex selections perfectly.
    try {
        span.appendChild(range.extractContents());
        range.insertNode(span);
        selection.removeAllRanges();
        selection.addRange(range);
    } catch(e) {
        console.error("Could not apply font size", e);
    }
  };

  return (
    <div className="flex items-center gap-1 p-2">
      <Select onValueChange={applyFontSize}>
        <SelectTrigger className="w-32">
          <SelectValue placeholder="Font Size" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="0.875rem">Small</SelectItem>
          <SelectItem value="1rem">Normal</SelectItem>
          <SelectItem value="1.25rem">Large</SelectItem>
          <SelectItem value="1.5rem">Huge</SelectItem>
        </SelectContent>
      </Select>

      <Separator orientation="vertical" className="h-6 mx-1" />

      <Button variant="ghost" size="icon" onClick={() => applyFormat('bold')}>
        <Bold className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => applyFormat('italic')}>
        <Italic className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => applyFormat('underline')}>
        <Underline className="h-4 w-4" />
      </Button>
      
      <Separator orientation="vertical" className="h-6 mx-1" />

      <Button variant="ghost" size="icon" onClick={() => applyFormat('justifyLeft')}>
        <AlignLeft className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => applyFormat('justifyCenter')}>
        <AlignCenter className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => applyFormat('justifyRight')}>
        <AlignRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

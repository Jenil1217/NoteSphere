import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function NoNoteSelected() {
  const placeholderImage = PlaceHolderImages.find(img => img.id === 'no-note-selected');

  return (
    <div className="flex h-full flex-col items-center justify-center bg-background p-8 text-center">
      {placeholderImage && (
        <Image
          src={placeholderImage.imageUrl}
          alt={placeholderImage.description}
          width={400}
          height={267}
          className="max-w-xs rounded-lg shadow-md"
          data-ai-hint={placeholderImage.imageHint}
        />
      )}
      <h2 className="mt-6 text-2xl font-semibold">Welcome to NoteSphere</h2>
      <p className="mt-2 max-w-md text-muted-foreground">
        Select a note from the list to view or edit, or create a new one to get started. Your ideas are safe with us.
      </p>
    </div>
  );
}

'use client';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { NoteList } from '@/components/note-list';
import { EditorContainer } from '@/components/editor-container';
import { Separator } from './ui/separator';

export function NotesAppLayout() {
  return (
    <SidebarProvider>
      <Sidebar side="left" className="border-r" collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-2">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6 text-primary"
                >
                    <path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z" />
                    <path d="M15 3v6h6" />
                </svg>
                <h1 className="text-xl font-semibold text-foreground group-data-[collapsible=icon]:hidden">
                    NoteSphere
                </h1>
            </div>
            <SidebarTrigger className="group-data-[collapsible=icon]:hidden" />
          </div>
          <Separator />
        </SidebarHeader>
        <SidebarContent>
            <NoteList />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <EditorContainer />
      </SidebarInset>
    </SidebarProvider>
  );
}

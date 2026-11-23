'use client';



interface EditorDocumentProps {
  chapterId: number;
  chapterTitle?: string;
  chapterContent?: string;
  onChapterTitleChange?: (newTitle: string) => void;
  onChapterContentChange?: (json: string) => void;
}

// export function EditorDocument({
//   chapterId,
//   chapterTitle = ``,
//   chapterContent,
//   onChapterTitleChange,
//   onChapterContentChange,
// }: EditorDocumentProps) {
//   return (
    
//   );
// }

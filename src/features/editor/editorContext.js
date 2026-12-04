// React context for the editor state.
import { createContext, useContext } from 'react';

export const EditorContext = createContext(null);

export function useEditor() {
  const editor = useContext(EditorContext);
  if (!editor) throw new Error('useEditor needs an EditorProvider above it');
  return editor;
}

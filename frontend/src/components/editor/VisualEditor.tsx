import React, { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { Bold, Italic, List, ListOrdered, Heading1, Heading2, Quote } from 'lucide-react';
import { documentHtmlExtensions } from './documentHtmlExtensions';

interface VisualEditorProps {
  content: string;
  onChange: (html: string) => void;
  onMagicFormat?: (text: string) => Promise<string | undefined>;
  onAprofundar?: (text: string) => Promise<string | undefined>;
}

const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-50 border-b border-slate-200">
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        className={`p-1.5 rounded-md hover:bg-slate-200 ${editor.isActive('bold') ? 'bg-slate-200 text-slate-900' : 'text-slate-500'}`}
        title="Negrito"
      >
        <Bold className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        className={`p-1.5 rounded-md hover:bg-slate-200 ${editor.isActive('italic') ? 'bg-slate-200 text-slate-900' : 'text-slate-500'}`}
        title="Itálico"
      >
        <Italic className="w-4 h-4" />
      </button>
      
      <div className="w-px h-5 bg-slate-300 mx-1"></div>
      
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={`p-1.5 rounded-md hover:bg-slate-200 ${editor.isActive('heading', { level: 1 }) ? 'bg-slate-200 text-slate-900' : 'text-slate-500'}`}
        title="Título 1"
      >
        <Heading1 className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`p-1.5 rounded-md hover:bg-slate-200 ${editor.isActive('heading', { level: 2 }) ? 'bg-slate-200 text-slate-900' : 'text-slate-500'}`}
        title="Título 2"
      >
        <Heading2 className="w-4 h-4" />
      </button>
      
      <div className="w-px h-5 bg-slate-300 mx-1"></div>

      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`p-1.5 rounded-md hover:bg-slate-200 ${editor.isActive('bulletList') ? 'bg-slate-200 text-slate-900' : 'text-slate-500'}`}
        title="Lista"
      >
        <List className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`p-1.5 rounded-md hover:bg-slate-200 ${editor.isActive('orderedList') ? 'bg-slate-200 text-slate-900' : 'text-slate-500'}`}
        title="Lista Numerada"
      >
        <ListOrdered className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={`p-1.5 rounded-md hover:bg-slate-200 ${editor.isActive('blockquote') ? 'bg-slate-200 text-slate-900' : 'text-slate-500'}`}
        title="Citação"
      >
        <Quote className="w-4 h-4" />
      </button>
    </div>
  );
};

import { Sparkles } from 'lucide-react';

export const VisualEditor: React.FC<VisualEditorProps> = ({ content, onChange, onMagicFormat, onAprofundar }) => {
  const [ydoc] = useState(() => new Y.Doc());
  const [provider, setProvider] = useState<WebsocketProvider | null>(null);

  useEffect(() => {
    // Connect to the Spring Boot WebSocket endpoint
    const wsProvider = new WebsocketProvider('ws://localhost:8080/ws/yjs', 'printweb-global-room', ydoc);
    setProvider(wsProvider);
    return () => wsProvider.destroy();
  }, [ydoc]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        history: false,
      }),
      ...documentHtmlExtensions,
      Collaboration.configure({
        document: ydoc,
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none p-4',
      },
    },
  });

  // Sync content if it changes externally
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content, false);
    }
  }, [content, editor]);

  return (
    <div className="flex flex-col h-full min-h-0 bg-white text-slate-800 relative">
      <MenuBar editor={editor} />
      
      {editor && (
        <BubbleMenu editor={editor} tippyOptions={{ duration: 200, animation: 'shift-away' }}>
          <div className="bg-white/70 backdrop-blur-md text-slate-800 rounded-2xl shadow-2xl overflow-hidden flex items-center p-1 border border-white/40 ring-1 ring-slate-900/5 divide-x divide-slate-200/50">
            <button 
              type="button"
              onClick={async () => {
                const { from, to } = editor.state.selection;
                const text = editor.state.doc.textBetween(from, to);
                if (onMagicFormat) {
                  const result = await onMagicFormat(text);
                  if (result) editor.chain().focus().deleteSelection().insertContent(result).run();
                }
              }} 
              className="px-4 py-2 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer hover:bg-white hover:shadow-sm rounded-xl text-sky-700 hover:text-sky-600 group"
            >
              <div className="p-1 bg-sky-100 rounded-md group-hover:bg-sky-200 transition-colors">
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              </div>
              Formatar Mágica
            </button>
            <button 
              type="button"
              onClick={async () => {
                const { from, to } = editor.state.selection;
                const text = editor.state.doc.textBetween(from, to);
                if (onAprofundar) {
                  const result = await onAprofundar(text);
                  if (result) editor.chain().focus().deleteSelection().insertContent(result).run();
                }
              }} 
              className="px-4 py-2 text-xs font-bold transition-all cursor-pointer hover:bg-white hover:shadow-sm rounded-xl text-indigo-700 hover:text-indigo-600 ml-1"
            >
              Aprofundar Tema
            </button>
          </div>
        </BubbleMenu>
      )}

      <div className="flex-1 overflow-y-auto min-h-0 bg-slate-50/50">
        <EditorContent editor={editor} className="min-h-full h-full" />
      </div>
    </div>
  );
};

export default VisualEditor;

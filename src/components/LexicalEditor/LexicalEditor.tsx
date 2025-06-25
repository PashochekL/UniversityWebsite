import React, { useRef, useEffect } from "react";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $generateHtmlFromNodes } from "@lexical/html";
import { EditorState } from "lexical";
import "./lexical.css";

interface LexicalEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

function LexicalErrorBoundary({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function HtmlOnChangePlugin({ onChange }: { onChange: (html: string) => void }) {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const html = $generateHtmlFromNodes(editor);
        onChange(html);
      });
    });
  }, [editor, onChange]);
  return null;
}

const LexicalEditor: React.FC<LexicalEditorProps> = ({ value, onChange, placeholder }) => {
  const initialConfig = {
    namespace: "LexicalEditor",
    theme: {
      paragraph: "lexical-paragraph",
    },
    onError: (e: any) => {
      console.error(e);
    },
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <RichTextPlugin
        contentEditable={<ContentEditable className="lexical-editor-editable" />}
        placeholder={<div className="lexical-placeholder">{placeholder}</div>}
        ErrorBoundary={LexicalErrorBoundary}
      />
      <HistoryPlugin />
      <HtmlOnChangePlugin onChange={onChange} />
    </LexicalComposer>
  );
};

export default LexicalEditor;

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  X,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Code,
  Heading1,
  Heading2,
  Heading3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link,
  Minus,
} from 'lucide-react';

interface EditorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  onContentChange: (content: string) => void;
  nodeLabel: string;
}

interface ToolbarButtonProps {
  icon: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  tooltip: string;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  icon,
  onClick,
  active,
  tooltip,
}) => (
  <button
    onClick={onClick}
    className={`p-2 rounded-lg transition-all duration-150 relative group
              ${
                active
                  ? 'bg-canvas-accent text-white'
                  : 'hover:bg-canvas-elevated text-canvas-text-muted hover:text-canvas-text'
              }`}
    title={tooltip}
  >
    {icon}
    <span
      className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 text-xs
                    bg-canvas-elevated border border-canvas-border rounded-md
                    opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap
                    pointer-events-none z-50"
    >
      {tooltip}
    </span>
  </button>
);

const ToolbarDivider: React.FC = () => (
  <div className="w-px h-6 bg-canvas-border mx-1" />
);

const EditorPanel: React.FC<EditorPanelProps> = ({
  isOpen,
  onClose,
  content,
  onContentChange,
  nodeLabel,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());

  // Sync content to editor
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== content) {
      editorRef.current.innerHTML = content;
    }
  }, [content, isOpen]);

  const updateActiveFormats = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const formats = new Set<string>();

    if (document.queryCommandState('bold')) formats.add('bold');
    if (document.queryCommandState('italic')) formats.add('italic');
    if (document.queryCommandState('underline')) formats.add('underline');
    if (document.queryCommandState('insertOrderedList')) formats.add('ol');
    if (document.queryCommandState('insertUnorderedList')) formats.add('ul');

    setActiveFormats(formats);
  }, []);

  const execCommand = useCallback(
    (command: string, value?: string) => {
      document.execCommand(command, false, value);
      editorRef.current?.focus();
      updateActiveFormats();
      if (editorRef.current) {
        onContentChange(editorRef.current.innerHTML);
      }
    },
    [onContentChange, updateActiveFormats]
  );

  const formatBlock = useCallback(
    (tag: string) => {
      document.execCommand('formatBlock', false, tag);
      editorRef.current?.focus();
      if (editorRef.current) {
        onContentChange(editorRef.current.innerHTML);
      }
    },
    [onContentChange]
  );

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onContentChange(editorRef.current.innerHTML);
    }
    updateActiveFormats();
  }, [onContentChange, updateActiveFormats]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        document.execCommand('insertText', false, '    ');
      }

      // Keyboard shortcuts
      if (e.metaKey || e.ctrlKey) {
        switch (e.key.toLowerCase()) {
          case 'b':
            e.preventDefault();
            execCommand('bold');
            break;
          case 'i':
            e.preventDefault();
            execCommand('italic');
            break;
          case 'u':
            e.preventDefault();
            execCommand('underline');
            break;
        }
      }
    },
    [execCommand]
  );

  const insertCodeBlock = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const selectedText = range.toString();

    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.textContent = selectedText || 'Code here...';
    pre.appendChild(code);

    range.deleteContents();
    range.insertNode(pre);

    editorRef.current?.focus();
    if (editorRef.current) {
      onContentChange(editorRef.current.innerHTML);
    }
  }, [onContentChange]);

  const insertBlockquote = useCallback(() => {
    formatBlock('blockquote');
  }, [formatBlock]);

  const insertLink = useCallback(() => {
    const url = prompt('Enter URL:');
    if (url) {
      execCommand('createLink', url);
    }
  }, [execCommand]);

  const insertDivider = useCallback(() => {
    document.execCommand('insertHTML', false, '<hr/>');
    editorRef.current?.focus();
    if (editorRef.current) {
      onContentChange(editorRef.current.innerHTML);
    }
  }, [onContentChange]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed right-0 top-0 h-full w-[25%] min-w-[320px] bg-canvas-surface 
                   border-l border-canvas-border shadow-elevated z-50 flex flex-col
                   animate-slide-in"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-canvas-border">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-canvas-warning" />
          <h2 className="font-semibold text-canvas-text">{nodeLabel}</h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-canvas-elevated text-canvas-text-muted 
                   hover:text-canvas-text transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Toolbar */}
      <div className="p-2 border-b border-canvas-border bg-canvas-bg/50">
        <div className="flex flex-wrap items-center gap-0.5">
          {/* Headings */}
          <ToolbarButton
            icon={<Heading1 size={16} />}
            onClick={() => formatBlock('h1')}
            tooltip="Heading 1"
          />
          <ToolbarButton
            icon={<Heading2 size={16} />}
            onClick={() => formatBlock('h2')}
            tooltip="Heading 2"
          />
          <ToolbarButton
            icon={<Heading3 size={16} />}
            onClick={() => formatBlock('h3')}
            tooltip="Heading 3"
          />

          <ToolbarDivider />

          {/* Text formatting */}
          <ToolbarButton
            icon={<Bold size={16} />}
            onClick={() => execCommand('bold')}
            active={activeFormats.has('bold')}
            tooltip="Bold (⌘B)"
          />
          <ToolbarButton
            icon={<Italic size={16} />}
            onClick={() => execCommand('italic')}
            active={activeFormats.has('italic')}
            tooltip="Italic (⌘I)"
          />
          <ToolbarButton
            icon={<Underline size={16} />}
            onClick={() => execCommand('underline')}
            active={activeFormats.has('underline')}
            tooltip="Underline (⌘U)"
          />

          <ToolbarDivider />

          {/* Lists */}
          <ToolbarButton
            icon={<List size={16} />}
            onClick={() => execCommand('insertUnorderedList')}
            active={activeFormats.has('ul')}
            tooltip="Bullet List"
          />
          <ToolbarButton
            icon={<ListOrdered size={16} />}
            onClick={() => execCommand('insertOrderedList')}
            active={activeFormats.has('ol')}
            tooltip="Numbered List"
          />

          <ToolbarDivider />

          {/* Block elements */}
          <ToolbarButton
            icon={<Quote size={16} />}
            onClick={insertBlockquote}
            tooltip="Quote"
          />
          <ToolbarButton
            icon={<Code size={16} />}
            onClick={insertCodeBlock}
            tooltip="Code Block"
          />
          <ToolbarButton
            icon={<Link size={16} />}
            onClick={insertLink}
            tooltip="Insert Link"
          />
          <ToolbarButton
            icon={<Minus size={16} />}
            onClick={insertDivider}
            tooltip="Divider"
          />

          <ToolbarDivider />

          {/* Alignment */}
          <ToolbarButton
            icon={<AlignLeft size={16} />}
            onClick={() => execCommand('justifyLeft')}
            tooltip="Align Left"
          />
          <ToolbarButton
            icon={<AlignCenter size={16} />}
            onClick={() => execCommand('justifyCenter')}
            tooltip="Align Center"
          />
          <ToolbarButton
            icon={<AlignRight size={16} />}
            onClick={() => execCommand('justifyRight')}
            tooltip="Align Right"
          />
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-y-auto p-4">
        <div
          ref={editorRef}
          className="notion-editor text-canvas-text"
          contentEditable
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onSelect={updateActiveFormats}
          data-placeholder="Start writing your notes..."
          suppressContentEditableWarning
        />
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-canvas-border bg-canvas-bg/50">
        <div className="flex items-center justify-between text-xs text-canvas-text-muted">
          <span>Auto-saved</span>
          <span>
            Press <kbd className="px-1.5 py-0.5 rounded bg-canvas-elevated">⌘</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-canvas-elevated ml-1">B</kbd>
            {' '}for bold
          </span>
        </div>
      </div>
    </div>
  );
};

export default EditorPanel;

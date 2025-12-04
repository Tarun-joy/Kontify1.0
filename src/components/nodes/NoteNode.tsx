'use client';

import React, { memo, useState, useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  FileText,
  Trash2,
  MoreHorizontal,
  ExternalLink,
  Copy,
} from 'lucide-react';

interface NoteNodeData {
  label: string;
  content?: string;
  onOpenEditor?: (nodeId: string) => void;
  onDataChange?: (data: Partial<NoteNodeData>) => void;
  onDelete?: () => void;
  [key: string]: unknown;
}

interface NoteNodeProps {
  id: string;
  data: NoteNodeData;
  selected?: boolean;
}

const NoteNode: React.FC<NoteNodeProps> = ({
  id,
  data,
  selected,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const handleOpenEditor = useCallback(() => {
    data.onOpenEditor?.(id);
  }, [data, id]);

  const getPreviewText = useCallback(() => {
    if (!data.content) return 'Click to add notes...';
    // Strip HTML and truncate
    const text = data.content.replace(/<[^>]*>/g, '').trim();
    return text.length > 100 ? text.substring(0, 100) + '...' : text;
  }, [data.content]);

  const handleCopy = useCallback(() => {
    const text = data.content?.replace(/<[^>]*>/g, '') || '';
    navigator.clipboard.writeText(text);
    setShowMenu(false);
  }, [data.content]);

  return (
    <div
      className={`w-[280px] rounded-2xl bg-canvas-surface border-2 transition-all duration-200 node-enter cursor-pointer
                ${
                  selected
                    ? 'border-amber-500/60 shadow-[0_0_20px_rgba(245,158,11,0.3)]'
                    : 'border-canvas-border hover:border-canvas-border/80'
                }
                shadow-node`}
      onDoubleClick={handleOpenEditor}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-canvas-border">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/20">
            <FileText size={14} className="text-amber-500" />
          </div>
          <span className="font-medium text-sm text-canvas-text">
            {data.label}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleOpenEditor}
            className="p-1.5 rounded-lg hover:bg-canvas-elevated text-canvas-text-muted 
                     hover:text-canvas-text transition-colors"
            title="Open Editor"
          >
            <ExternalLink size={14} />
          </button>
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1.5 rounded-lg hover:bg-canvas-elevated text-canvas-text-muted 
                       hover:text-canvas-text transition-colors"
            >
              <MoreHorizontal size={14} />
            </button>
            {showMenu && (
              <div
                className="absolute right-0 top-full mt-1 w-36 py-1 bg-canvas-elevated 
                          border border-canvas-border rounded-xl shadow-elevated z-50"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={handleCopy}
                  className="w-full px-3 py-2 text-left text-sm text-canvas-text-muted 
                           hover:text-canvas-text hover:bg-canvas-surface flex items-center gap-2"
                >
                  <Copy size={14} />
                  Copy text
                </button>
                <button
                  onClick={() => {
                    data.onDelete?.();
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm text-red-400 
                           hover:text-red-300 hover:bg-canvas-surface flex items-center gap-2"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content Preview */}
      <div
        className="p-3 min-h-[80px] hover:bg-canvas-bg/30 transition-colors"
        onClick={handleOpenEditor}
      >
        <p
          className={`text-sm leading-relaxed ${
            data.content
              ? 'text-canvas-text'
              : 'text-canvas-text-muted italic'
          }`}
        >
          {getPreviewText()}
        </p>
      </div>

      {/* Footer hint */}
      <div className="px-3 pb-2">
        <p className="text-xs text-canvas-text-muted opacity-60">
          Double-click or press icon to edit
        </p>
      </div>

      {/* Handles */}
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-amber-500 !border-amber-600"
      />
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-amber-500 !border-amber-600"
      />
    </div>
  );
};

export default memo(NoteNode);

'use client';

import React, { memo, useState, useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import { TextCursor, Trash2, Copy, MoreHorizontal } from 'lucide-react';

interface InputNodeData {
  label: string;
  content?: string;
  onDataChange?: (data: Partial<InputNodeData>) => void;
  onDelete?: () => void;
  [key: string]: unknown;
}

interface InputNodeProps {
  data: InputNodeData;
  selected?: boolean;
}

const InputNode: React.FC<InputNodeProps> = ({ data, selected }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [inputValue, setInputValue] = useState(data.content || '');

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value;
      setInputValue(value);
      data.onDataChange?.({ content: value });
    },
    [data]
  );

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(inputValue);
    setShowMenu(false);
  }, [inputValue]);

  return (
    <div
      className={`min-w-[280px] rounded-2xl bg-canvas-surface border-2 transition-all duration-200 node-enter
                ${
                  selected
                    ? 'border-green-500/60 shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                    : 'border-canvas-border hover:border-canvas-border/80'
                }
                shadow-node`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-canvas-border">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-green-500/20">
            <TextCursor size={14} className="text-green-500" />
          </div>
          <span className="font-medium text-sm text-canvas-text">
            {data.label}
          </span>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 rounded-lg hover:bg-canvas-elevated text-canvas-text-muted 
                     hover:text-canvas-text transition-colors"
          >
            <MoreHorizontal size={14} />
          </button>
          {showMenu && (
            <div
              className="absolute right-0 top-full mt-1 w-36 py-1 bg-canvas-elevated 
                        border border-canvas-border rounded-xl shadow-elevated z-50"
            >
              <button
                onClick={handleCopy}
                className="w-full px-3 py-2 text-left text-sm text-canvas-text-muted 
                         hover:text-canvas-text hover:bg-canvas-surface flex items-center gap-2"
              >
                <Copy size={14} />
                Copy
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

      {/* Content */}
      <div className="p-3">
        <textarea
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Enter your input text..."
          className="w-full min-h-[80px] bg-canvas-bg border border-canvas-border rounded-xl p-3
                   text-sm text-canvas-text placeholder:text-canvas-text-muted
                   focus:outline-none focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20
                   resize-none transition-all"
        />
      </div>

      {/* Handles */}
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-green-500 !border-green-600"
      />
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-green-500 !border-green-600"
      />
    </div>
  );
};

export default memo(InputNode);

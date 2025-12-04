'use client';

import React from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  FileText,
  TextCursor,
  Layers,
  Sparkles,
  Key,
  Settings,
} from 'lucide-react';

interface NodeTypeItem {
  type: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const nodeTypes: NodeTypeItem[] = [
  {
    type: 'inputNode',
    label: 'Input',
    description: 'Text or data input',
    icon: <TextCursor size={20} />,
    color: '#22c55e',
  },
  {
    type: 'chatNode',
    label: 'Chat',
    description: 'AI conversation',
    icon: <MessageSquare size={20} />,
    color: '#6366f1',
  },
  {
    type: 'noteNode',
    label: 'Note Editor',
    description: 'Rich text notes',
    icon: <FileText size={20} />,
    color: '#f59e0b',
  },
];

const Sidebar: React.FC = () => {
  const onDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    nodeType: string
  ) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-64 h-full bg-canvas-surface border-r border-canvas-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-canvas-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-canvas-accent/20">
            <Layers size={20} className="text-canvas-accent" />
          </div>
          <div>
            <h1 className="font-semibold text-canvas-text">Node Canvas</h1>
            <p className="text-xs text-canvas-text-muted">
              Drag nodes to canvas
            </p>
          </div>
        </div>
      </div>

      {/* Node Types */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="mb-4">
          <h2 className="text-xs font-medium text-canvas-text-muted uppercase tracking-wider mb-3">
            Node Types
          </h2>
          <div className="space-y-2">
            {nodeTypes.map((node) => (
              <div
                key={node.type}
                className="group p-3 rounded-xl bg-canvas-elevated border border-canvas-border 
                         hover:border-canvas-accent/50 hover:shadow-glow cursor-grab active:cursor-grabbing
                         transition-all duration-200"
                draggable
                onDragStart={(e) => onDragStart(e, node.type)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="p-2 rounded-lg transition-colors duration-200"
                    style={{
                      backgroundColor: `${node.color}20`,
                      color: node.color,
                    }}
                  >
                    {node.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-canvas-text text-sm">
                      {node.label}
                    </div>
                    <div className="text-xs text-canvas-text-muted truncate">
                      {node.description}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-canvas-accent/10 to-canvas-accent/5 border border-canvas-accent/20">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-canvas-accent" />
            <span className="text-xs font-medium text-canvas-accent">
              Quick Tips
            </span>
          </div>
          <ul className="text-xs text-canvas-text-muted space-y-1">
            <li>• Drag nodes onto the canvas</li>
            <li>• Connect nodes by dragging handles</li>
            <li>• Click notes to open editor</li>
            <li>• Use scroll to zoom</li>
          </ul>
        </div>
      </div>

      {/* Footer with Settings */}
      <div className="p-4 border-t border-canvas-border space-y-2">
        <Link
          href="/credentials"
          className="flex items-center gap-3 p-3 rounded-xl bg-canvas-elevated border border-canvas-border
                   hover:border-canvas-accent/50 hover:bg-canvas-accent/5 transition-all duration-200 group"
        >
          <div className="p-2 rounded-lg bg-canvas-accent/20 group-hover:bg-canvas-accent/30 transition-colors">
            <Key size={16} className="text-canvas-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-canvas-text text-sm">Credentials</div>
            <div className="text-xs text-canvas-text-muted">Manage API keys</div>
          </div>
          <Settings size={14} className="text-canvas-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
        <div className="text-xs text-canvas-text-muted text-center pt-2">
          Built with React Flow
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

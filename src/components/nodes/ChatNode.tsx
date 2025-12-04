'use client';

import React, { memo, useState, useCallback, useRef, useEffect } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  MessageSquare,
  Trash2,
  Send,
  MoreHorizontal,
  User,
  Bot,
  Loader2,
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatNodeData {
  label: string;
  messages?: Message[];
  onDataChange?: (data: Partial<ChatNodeData>) => void;
  onDelete?: () => void;
  [key: string]: unknown;
}

interface ChatNodeProps {
  data: ChatNodeData;
  selected?: boolean;
}

const ChatNode: React.FC<ChatNodeProps> = ({ data, selected }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [messages, setMessages] = useState<Message[]>(data.messages || []);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const simulateResponse = useCallback(
    (userMessage: string) => {
      setIsTyping(true);
      // Simulate AI response delay
      setTimeout(() => {
        const responses = [
          "I understand. Let me help you with that.",
          "That's an interesting point. Here's my perspective...",
          "Based on the connected nodes, I can see...",
          "Processing your request. Here's what I found...",
          "Great question! Let me elaborate on that.",
        ];
        const randomResponse =
          responses[Math.floor(Math.random() * responses.length)];

        const newMessages: Message[] = [
          ...messages,
          { role: 'user', content: userMessage },
          { role: 'assistant', content: randomResponse },
        ];

        setMessages(newMessages);
        data.onDataChange?.({ messages: newMessages });
        setIsTyping(false);
      }, 1000 + Math.random() * 1000);
    },
    [messages, data]
  );

  const handleSend = useCallback(() => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    simulateResponse(userMessage);
  }, [inputValue, isTyping, simulateResponse]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  return (
    <div
      className={`w-[320px] rounded-2xl bg-canvas-surface border-2 transition-all duration-200 node-enter
                ${
                  selected
                    ? 'border-canvas-accent/60 shadow-glow'
                    : 'border-canvas-border hover:border-canvas-border/80'
                }
                shadow-node`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-canvas-border">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-canvas-accent/20">
            <MessageSquare size={14} className="text-canvas-accent" />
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
                onClick={() => {
                  setMessages([]);
                  data.onDataChange?.({ messages: [] });
                  setShowMenu(false);
                }}
                className="w-full px-3 py-2 text-left text-sm text-canvas-text-muted 
                         hover:text-canvas-text hover:bg-canvas-surface flex items-center gap-2"
              >
                Clear chat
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

      {/* Messages */}
      <div className="h-[200px] overflow-y-auto p-3 space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-canvas-text-muted text-sm">
            <div className="text-center">
              <Bot size={24} className="mx-auto mb-2 opacity-50" />
              <p>Start a conversation</p>
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-2 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-6 h-6 rounded-full bg-canvas-accent/20 flex items-center justify-center flex-shrink-0">
                  <Bot size={12} className="text-canvas-accent" />
                </div>
              )}
              <div
                className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${
                  msg.role === 'user'
                    ? 'bg-canvas-accent text-white rounded-br-md'
                    : 'bg-canvas-elevated text-canvas-text rounded-bl-md'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div className="w-6 h-6 rounded-full bg-canvas-border flex items-center justify-center flex-shrink-0">
                  <User size={12} className="text-canvas-text-muted" />
                </div>
              )}
            </div>
          ))
        )}
        {isTyping && (
          <div className="flex gap-2">
            <div className="w-6 h-6 rounded-full bg-canvas-accent/20 flex items-center justify-center flex-shrink-0">
              <Bot size={12} className="text-canvas-accent" />
            </div>
            <div className="px-3 py-2 rounded-2xl rounded-bl-md bg-canvas-elevated">
              <Loader2 size={14} className="animate-spin text-canvas-text-muted" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-canvas-border">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            disabled={isTyping}
            className="flex-1 bg-canvas-bg border border-canvas-border rounded-xl px-3 py-2
                     text-sm text-canvas-text placeholder:text-canvas-text-muted
                     focus:outline-none focus:border-canvas-accent/50 focus:ring-2 focus:ring-canvas-accent/20
                     disabled:opacity-50 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isTyping}
            className="p-2 rounded-xl bg-canvas-accent hover:bg-canvas-accentHover 
                     text-white disabled:opacity-50 disabled:cursor-not-allowed
                     transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </div>

      {/* Handles */}
      <Handle
        type="source"
        position={Position.Right}
        className="!bg-canvas-accent !border-canvas-accentHover"
      />
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-canvas-accent !border-canvas-accentHover"
      />
    </div>
  );
};

export default memo(ChatNode);

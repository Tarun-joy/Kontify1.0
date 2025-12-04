'use client';

import React, { useCallback, useState, useRef, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  ReactFlowProvider,
  useReactFlow,
  NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { v4 as uuidv4 } from 'uuid';

import InputNode from './nodes/InputNode';
import ChatNode from './nodes/ChatNode';
import NoteNode from './nodes/NoteNode';
import Sidebar from './Sidebar';
import EditorPanel from './EditorPanel';

const nodeTypes: NodeTypes = {
  inputNode: InputNode,
  chatNode: ChatNode,
  noteNode: NoteNode,
};

interface NodeData {
  label: string;
  content?: string;
  messages?: Array<{ role: string; content: string }>;
  onOpenEditor?: (nodeId: string) => void;
  [key: string]: unknown;
}

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

function Flow() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const { screenToFlowPosition } = useReactFlow();

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId),
    [nodes, selectedNodeId]
  );

  // Type-safe access to node data
  const selectedNodeData = selectedNode?.data as NodeData | undefined;

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: '#6366f1', strokeWidth: 2 },
          },
          eds
        )
      );
    },
    [setEdges]
  );

  const handleOpenEditor = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId);
    setEditorOpen(true);
  }, []);

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node<NodeData> = {
        id: uuidv4(),
        type,
        position,
        data: getInitialNodeData(type, handleOpenEditor),
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [screenToFlowPosition, setNodes, handleOpenEditor]
  );

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (node.type === 'noteNode') {
        setSelectedNodeId(node.id);
        setEditorOpen(true);
      }
    },
    []
  );

  const handleEditorClose = useCallback(() => {
    setEditorOpen(false);
  }, []);

  const handleEditorContentChange = useCallback(
    (content: string) => {
      if (!selectedNodeId) return;
      setNodes((nds) =>
        nds.map((node) =>
          node.id === selectedNodeId
            ? { ...node, data: { ...node.data, content } }
            : node
        )
      );
    },
    [selectedNodeId, setNodes]
  );

  const handleNodeDataChange = useCallback(
    (nodeId: string, newData: Partial<NodeData>) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, ...newData } }
            : node
        )
      );
    },
    [setNodes]
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((node) => node.id !== nodeId));
      setEdges((eds) =>
        eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      );
      if (selectedNodeId === nodeId) {
        setEditorOpen(false);
        setSelectedNodeId(null);
      }
    },
    [setNodes, setEdges, selectedNodeId]
  );

  // Inject callbacks into node data
  const nodesWithCallbacks = useMemo(
    () =>
      nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          onOpenEditor: handleOpenEditor,
          onDataChange: (newData: Partial<NodeData>) =>
            handleNodeDataChange(node.id, newData),
          onDelete: () => handleDeleteNode(node.id),
        },
      })),
    [nodes, handleOpenEditor, handleNodeDataChange, handleDeleteNode]
  );

  return (
    <div className="h-screen w-screen flex bg-canvas-bg">
      <Sidebar />
      <div
        className={`flex-1 h-full transition-all duration-300 ease-out ${
          editorOpen ? 'mr-[25%]' : ''
        }`}
        ref={reactFlowWrapper}
      >
        <ReactFlow
          nodes={nodesWithCallbacks}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onNodeClick={handleNodeClick}
          nodeTypes={nodeTypes}
          fitView
          snapToGrid
          snapGrid={[16, 16]}
          defaultEdgeOptions={{
            animated: true,
            style: { stroke: '#6366f1', strokeWidth: 2 },
          }}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={24}
            size={1}
            color="#2a2a3a"
          />
          <Controls />
          <MiniMap
            nodeColor={(node) => {
              switch (node.type) {
                case 'inputNode':
                  return '#22c55e';
                case 'chatNode':
                  return '#6366f1';
                case 'noteNode':
                  return '#f59e0b';
                default:
                  return '#9898a8';
              }
            }}
            maskColor="rgba(10, 10, 15, 0.8)"
          />
        </ReactFlow>
      </div>
      <EditorPanel
        isOpen={editorOpen}
        onClose={handleEditorClose}
        content={selectedNodeData?.content || ''}
        onContentChange={handleEditorContentChange}
        nodeLabel={selectedNodeData?.label || 'Note'}
      />
    </div>
  );
}

function getInitialNodeData(
  type: string,
  onOpenEditor: (nodeId: string) => void
): NodeData {
  switch (type) {
    case 'inputNode':
      return {
        label: 'Input',
        content: '',
      };
    case 'chatNode':
      return {
        label: 'Chat',
        messages: [],
      };
    case 'noteNode':
      return {
        label: 'Note',
        content: '',
        onOpenEditor,
      };
    default:
      return { label: 'Node' };
  }
}

export default function NodeCanvas() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
}

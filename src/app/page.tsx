'use client';

import dynamic from 'next/dynamic';

const NodeCanvas = dynamic(() => import('@/components/NodeCanvas'), {
  ssr: false,
  loading: () => (
    <div className="h-screen w-screen bg-canvas-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-canvas-accent border-t-transparent rounded-full animate-spin" />
        <span className="text-canvas-text-muted">Loading Canvas...</span>
      </div>
    </div>
  ),
});

export default function Home() {
  return <NodeCanvas />;
}

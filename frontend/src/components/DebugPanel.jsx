import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronUp } from 'lucide-react';

const DebugPanel = ({ debugData }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!debugData) return null;

  return (
    <div className="max-w-7xl mx-auto mb-12">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-xs font-mono text-gray-400 hover:text-gray-600 transition-colors w-full justify-center py-2"
      >
        <Terminal className="w-3 h-3" />
        {isOpen ? 'Hide Debug Info' : 'Show Debug Info'}
        {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {isOpen && (
        <div className="mt-2 bg-gray-900 text-gray-300 p-4 rounded-lg font-mono text-xs overflow-x-auto shadow-inner">
          <pre>{JSON.stringify(debugData, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default DebugPanel;

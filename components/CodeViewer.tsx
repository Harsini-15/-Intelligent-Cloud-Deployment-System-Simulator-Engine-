
import React, { useState } from 'react';
import { getProjectSource } from '../services/CodeGenerator';
import { FileNode } from '../types';
import { ChevronRight, ChevronDown, FileCode, Folder, Copy, Check } from 'lucide-react';

const CodeViewer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [copied, setCopied] = useState(false);
  const source = getProjectSource();

  const handleCopy = () => {
    if (selectedFile?.content) {
      navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex gap-6 h-[70vh] animate-in slide-in-from-bottom-4 duration-500">
      <div className="w-80 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-2xl">
        <div className="p-4 border-b border-slate-800 bg-slate-800/50 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-400 uppercase">Project Structure</span>
          <span className="px-2 py-0.5 bg-slate-700 text-[10px] text-slate-300 rounded font-mono">/app</span>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {source.map(node => (
            <TreeNode key={node.name} node={node} onSelect={setSelectedFile} selectedName={selectedFile?.name} />
          ))}
        </div>
      </div>

      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-2xl">
        {selectedFile ? (
          <>
            <div className="p-4 border-b border-slate-800 bg-slate-800/50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileCode size={16} className="text-blue-400" />
                <span className="text-sm font-bold text-slate-200 font-mono">{selectedFile.name}</span>
              </div>
              <button 
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs text-slate-300 transition-colors"
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy Code'}
              </button>
            </div>
            <pre className="flex-1 overflow-auto p-6 font-mono text-sm text-slate-300 leading-relaxed bg-[#0d1117]">
              <code>{selectedFile.content}</code>
            </pre>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-12 text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <FileCode size={32} />
            </div>
            <h3 className="font-bold text-slate-300 mb-2">Select a file to view source</h3>
            <p className="max-w-xs text-sm">
              Explore the production-ready Python services, Docker configurations, and the auto-scaling algorithm logic.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const TreeNode: React.FC<{ 
  node: FileNode; 
  depth?: number; 
  onSelect: (node: FileNode) => void;
  selectedName?: string;
}> = ({ node, depth = 0, onSelect, selectedName }) => {
  const [isOpen, setIsOpen] = useState(depth === 0);
  
  if (node.type === 'folder') {
    return (
      <div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center gap-2 py-1.5 px-2 hover:bg-slate-800 rounded group transition-colors"
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
        >
          {isOpen ? <ChevronDown size={14} className="text-slate-500" /> : <ChevronRight size={14} className="text-slate-500" />}
          <Folder size={16} className="text-blue-400 fill-blue-400/20" />
          <span className="text-sm font-medium text-slate-300 group-hover:text-white">{node.name}</span>
        </button>
        {isOpen && node.children?.map(child => (
          <TreeNode key={child.name} node={child} depth={depth + 1} onSelect={onSelect} selectedName={selectedName} />
        ))}
      </div>
    );
  }

  return (
    <button 
      onClick={() => onSelect(node)}
      className={`w-full flex items-center gap-2 py-1.5 px-2 rounded group transition-colors ${selectedName === node.name ? 'bg-blue-600/20 border-l-2 border-blue-500' : 'hover:bg-slate-800'}`}
      style={{ paddingLeft: `${depth * 12 + 22}px` }}
    >
      <FileCode size={16} className={selectedName === node.name ? 'text-blue-400' : 'text-slate-500'} />
      <span className={`text-sm font-medium ${selectedName === node.name ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
        {node.name}
      </span>
    </button>
  );
};

export default CodeViewer;

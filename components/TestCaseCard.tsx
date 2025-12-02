import React, { useState } from 'react';
import { TestCase, Priority } from '../types';
import { Trash2, Edit2, Check, X, ChevronDown, ChevronUp, AlertCircle, List } from 'lucide-react';

interface TestCaseCardProps {
  testCase: TestCase;
  onDelete: (id: string) => void;
  onUpdate: (updated: TestCase) => void;
}

const TestCaseCard: React.FC<TestCaseCardProps> = ({ testCase, onDelete, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [editedData, setEditedData] = useState<TestCase>(testCase);

  const handleSave = () => {
    onUpdate(editedData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedData(testCase);
    setIsEditing(false);
  };

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case Priority.High: return 'bg-red-100 text-red-800 border-red-200';
      case Priority.Medium: return 'bg-amber-100 text-amber-800 border-amber-200';
      case Priority.Low: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-lg border border-brand-200 mb-4 animate-fade-in relative ring-2 ring-brand-100">
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Resumen</label>
            <input
              type="text"
              value={editedData.summary}
              onChange={(e) => setEditedData({ ...editedData, summary: e.target.value })}
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-5">
             <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Prioridad</label>
              <select
                value={editedData.priority}
                onChange={(e) => setEditedData({ ...editedData, priority: e.target.value as Priority })}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-brand-500 outline-none"
              >
                {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
             <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Precondiciones</label>
              <input
                type="text"
                value={editedData.preconditions}
                onChange={(e) => setEditedData({ ...editedData, preconditions: e.target.value })}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Pasos (Uno por línea)</label>
            <textarea
              value={editedData.steps.join('\n')}
              onChange={(e) => setEditedData({ ...editedData, steps: e.target.value.split('\n') })}
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm h-32 font-mono text-slate-700 focus:ring-2 focus:ring-brand-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Resultado Esperado</label>
            <textarea
              value={editedData.expectedResult}
              onChange={(e) => setEditedData({ ...editedData, expectedResult: e.target.value })}
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm h-20 focus:ring-2 focus:ring-brand-500 outline-none resize-none"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button onClick={handleCancel} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center">
              <X className="w-4 h-4 mr-1.5" /> Cancelar
            </button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 rounded-lg shadow-sm flex items-center transition-all">
              <Check className="w-4 h-4 mr-1.5" /> Guardar Cambios
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border rounded-xl transition-all duration-300 mb-4 group ${isExpanded ? 'border-brand-200 shadow-md' : 'border-slate-200 shadow-sm hover:border-brand-300 hover:shadow-md'}`}>
      <div className="p-5 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3 mb-2">
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${getPriorityColor(testCase.priority)}`}>
                {testCase.priority}
              </span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline-block">#{testCase.id.slice(0, 8)}</span>
            </div>
            <h3 className="font-semibold text-slate-800 text-lg leading-snug truncate pr-4">{testCase.summary}</h3>
          </div>
          
          <div className="flex items-center space-x-1 pl-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setIsEditing(true)}
              className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
              title="Editar"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button 
              onClick={() => onDelete(testCase.id)}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Eliminar"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className={`p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {!isExpanded && (
           <p className="mt-2 text-sm text-slate-500 line-clamp-2">{testCase.description || testCase.steps[0]}</p>
        )}
      </div>

      {isExpanded && (
        <div className="px-5 pb-6 pt-0 animate-fade-in">
          <div className="h-px bg-slate-100 mb-5"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm mb-6">
            <div className="space-y-2">
               <div className="flex items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <AlertCircle className="w-3.5 h-3.5 mr-1.5" />
                  Precondiciones
               </div>
               <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-700">
                  {testCase.preconditions}
               </div>
            </div>
             <div className="space-y-2">
               <div className="flex items-center text-emerald-600 text-xs font-bold uppercase tracking-wider">
                  <Check className="w-3.5 h-3.5 mr-1.5" />
                  Resultado Esperado
               </div>
               <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100 text-slate-700">
                  {testCase.expectedResult}
               </div>
            </div>
          </div>
          
          <div className="space-y-3">
             <div className="flex items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
                <List className="w-3.5 h-3.5 mr-1.5" />
                Pasos de Prueba
             </div>
             <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                {testCase.steps.map((step, idx) => (
                  <div key={idx} className="flex items-start p-3 border-b border-slate-100 last:border-0 hover:bg-white transition-colors">
                    <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold mr-3 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-slate-700 text-sm leading-relaxed">{step}</span>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestCaseCard;
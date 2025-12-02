import React, { useState } from 'react';
import { X, Check, AlertCircle, Loader2, Send } from 'lucide-react';
import { JiraConfig } from '../types';

interface JiraExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (config: JiraConfig) => Promise<void>;
  isExporting: boolean;
  progress: { current: number; total: number };
}

const JiraExportModal: React.FC<JiraExportModalProps> = ({ isOpen, onClose, onExport, isExporting, progress }) => {
  const [config, setConfig] = useState<JiraConfig>({
    domain: '',
    email: '',
    apiToken: '',
    projectKey: '',
    issueType: 'Task' // Default to Task, user can change to Bug
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExport(config);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-[#0052CC] to-[#0747A6] p-4 flex justify-between items-center text-white">
          <div className="flex items-center space-x-2">
            <Send className="w-5 h-5" />
            <h3 className="font-bold text-lg">Exportar a Jira</h3>
          </div>
          {!isExporting && (
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-6">
          {isExporting ? (
            <div className="py-8 text-center space-y-4">
              <Loader2 className="w-12 h-12 text-[#0052CC] animate-spin mx-auto" />
              <div>
                <h4 className="font-semibold text-slate-800">Exportando incidencias...</h4>
                <p className="text-sm text-slate-500 mt-1">
                  Procesando {progress.current} de {progress.total}
                </p>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 mt-4 overflow-hidden">
                <div 
                  className="bg-[#0052CC] h-2.5 rounded-full transition-all duration-300" 
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-slate-400 mt-4 max-w-xs mx-auto">
                Nota: Si esto falla, verifica que tu navegador no esté bloqueando las peticiones (CORS).
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Dominio de Jira</label>
                  <input
                    required
                    type="text"
                    placeholder="tu-empresa.atlassian.net"
                    value={config.domain}
                    onChange={e => setConfig({...config, domain: e.target.value})}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white text-slate-900 focus:ring-2 focus:ring-[#0052CC] outline-none placeholder-slate-400"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                   <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Clave Proyecto</label>
                    <input
                      required
                      type="text"
                      placeholder="EJ: PROJ"
                      value={config.projectKey}
                      onChange={e => setConfig({...config, projectKey: e.target.value.toUpperCase()})}
                      className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white text-slate-900 focus:ring-2 focus:ring-[#0052CC] outline-none placeholder-slate-400"
                    />
                  </div>
                   <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Tipo Incidencia</label>
                    <input
                      required
                      type="text"
                      placeholder="Task, Bug, etc."
                      value={config.issueType}
                      onChange={e => setConfig({...config, issueType: e.target.value})}
                      className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white text-slate-900 focus:ring-2 focus:ring-[#0052CC] outline-none placeholder-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Email</label>
                  <input
                    required
                    type="email"
                    placeholder="usuario@empresa.com"
                    value={config.email}
                    onChange={e => setConfig({...config, email: e.target.value})}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white text-slate-900 focus:ring-2 focus:ring-[#0052CC] outline-none placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">API Token</label>
                  <input
                    required
                    type="password"
                    placeholder="Pegar API Token aquí"
                    value={config.apiToken}
                    onChange={e => setConfig({...config, apiToken: e.target.value})}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white text-slate-900 focus:ring-2 focus:ring-[#0052CC] outline-none placeholder-slate-400"
                  />
                  <a 
                    href="https://id.atlassian.com/manage-profile/security/api-tokens" 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-[10px] text-[#0052CC] hover:underline mt-1 block"
                  >
                    Generar API Token de Atlassian &rarr;
                  </a>
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button 
                  type="button" 
                  onClick={onClose} 
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 text-sm font-bold bg-[#0052CC] text-white hover:bg-[#0747A6] rounded-lg shadow-sm flex items-center transition-all"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Conectar y Exportar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default JiraExportModal;
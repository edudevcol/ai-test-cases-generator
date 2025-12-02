import React, { useState, useRef } from 'react';
import { extractTextFromPdf } from './services/pdfService';
import { generateTestCases } from './services/geminiService';
import { exportToJira } from './services/jiraService';
import TestCaseCard from './components/TestCaseCard';
import JiraExportModal from './components/JiraExportModal';
import { TestCase, Priority, JiraConfig } from './types';
import {
  Sparkles,
  Upload,
  FileText,
  Plus,
  Download,
  RefreshCw,
  AlertCircle,
  Briefcase,
  ChevronRight,
  Layout,
  ExternalLink
} from 'lucide-react';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Jira State
  const [isJiraModalOpen, setIsJiraModalOpen] = useState(false);
  const [isExportingJira, setIsExportingJira] = useState(false);
  const [jiraProgress, setJiraProgress] = useState({ current: 0, total: 0 });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    try {
      let text = '';
      if (file.type === 'application/pdf') {
        text = await extractTextFromPdf(file);
      } else {
        text = await file.text();
      }
      setInputText(text);
    } catch (err) {
      setError("No se pudo leer el archivo. Asegúrate de que sea un PDF o texto válido.");
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      setError("Por favor ingresa texto o sube un archivo primero.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const generated = await generateTestCases(inputText);
      setTestCases(prev => [...prev, ...generated]);
    } catch (err: any) {
      setError(err.message || "Error al generar casos de prueba.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    setTestCases(testCases.filter(tc => tc.id !== id));
  };

  const handleUpdate = (updatedCase: TestCase) => {
    setTestCases(testCases.map(tc => tc.id === updatedCase.id ? updatedCase : tc));
  };

  const handleAddManual = () => {
    const newCase: TestCase = {
      id: crypto.randomUUID(),
      summary: "Nuevo Caso de Prueba",
      description: "",
      preconditions: "",
      steps: ["Paso 1"],
      expectedResult: "",
      priority: Priority.Medium,
      isSelected: true
    };
    setTestCases([newCase, ...testCases]);
  };

  const handleExportCSV = () => {
    if (testCases.length === 0) return;

    const headers = ["Resumen", "Descripción", "Precondiciones", "Pasos", "Resultado Esperado", "Prioridad"];

    const rows = testCases.map(tc => {
      const stepsString = tc.steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
      return [
        `"${tc.summary.replace(/"/g, '""')}"`,
        `"${tc.description.replace(/"/g, '""')}"`,
        `"${tc.preconditions.replace(/"/g, '""')}"`,
        `"${stepsString.replace(/"/g, '""')}"`,
        `"${tc.expectedResult.replace(/"/g, '""')}"`,
        `"${tc.priority}"`
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `casos_de_prueba_jira_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleJiraExport = async (config: JiraConfig) => {
    setIsExportingJira(true);
    setJiraProgress({ current: 0, total: testCases.length });
    setError(null);

    try {
      const result = await exportToJira(testCases, config, (curr, total) => {
        setJiraProgress({ current: curr, total });
      });

      setIsJiraModalOpen(false);

      if (result.failed > 0) {
        // Construct a helpful error message
        let errorMsg = `Se exportaron ${result.success} casos. Fallaron ${result.failed}.`;
        if (result.errors.length > 0) {
          if (result.errors.some(e => e.includes("CORS"))) {
            errorMsg += " IMPORTANTE: El navegador bloqueó la conexión (CORS). Para demos locales, usa una extensión 'Allow CORS' o un proxy.";
          } else {
            errorMsg += ` Detalles: ${result.errors[0]}`;
          }
        }
        setError(errorMsg);
      } else {
        alert(`¡Éxito! Se han creado ${result.success} incidencias en Jira.`);
      }

    } catch (err: any) {
      setError(`Error inesperado: ${err.message}`);
      setIsJiraModalOpen(false);
    } finally {
      setIsExportingJira(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800 bg-slate-50">
      <JiraExportModal
        isOpen={isJiraModalOpen}
        onClose={() => setIsJiraModalOpen(false)}
        onExport={handleJiraExport}
        isExporting={isExportingJira}
        progress={jiraProgress}
      />

      {/* Professional Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-brand-600 to-brand-700 p-2 rounded-lg text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">AI Test Case Generator</h1>
              <p className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">Generador de Tests con IA</p>
            </div>
          </div>
          <div className="flex items-center">
            <div className="hidden md:flex items-center px-3 py-1 bg-slate-100 rounded-full border border-slate-200 text-xs font-medium text-slate-600 mr-4">
              <Briefcase className="w-3.5 h-3.5 mr-1.5" />
              Demo
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">

          {/* Input Panel */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-brand-600" />
                  Requisitos de Entrada
                </h2>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Historias de Usuario / Criterios
                </label>
                <div className="relative flex-1 mb-4 group">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Como usuario, quiero iniciar sesión para que..."
                    className="w-full h-full min-h-[200px] p-4 bg-white text-slate-900 border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none text-sm leading-relaxed transition-shadow shadow-sm group-hover:border-slate-400"
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-slate-400 pointer-events-none bg-white px-2 rounded border border-slate-100">
                    {inputText.length} caracteres
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center transition-all shadow-sm hover:shadow"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Subir PDF/TXT
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept=".txt,.md,.pdf"
                      className="hidden"
                    />
                    <button
                      onClick={handleAddManual}
                      className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center transition-all shadow-sm hover:shadow"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Crear Manual
                    </button>
                  </div>

                  <button
                    onClick={handleGenerate}
                    disabled={isLoading || !inputText}
                    className={`w-full py-3 rounded-lg text-sm font-bold text-white flex items-center justify-center shadow-md transition-all
                        ${isLoading || !inputText
                        ? 'bg-slate-300 cursor-not-allowed'
                        : 'bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 hover:shadow-lg transform active:scale-[0.99]'}`}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                        Analizando y Generando...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Generar Casos de Prueba
                      </>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="mx-6 mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-lg text-sm flex items-start animate-fade-in">
                  <AlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">{error}</div>
                </div>
              )}
            </div>

            <div className="bg-slate-100 p-5 rounded-xl border border-slate-200/60 hidden lg:block">
              <h3 className="font-semibold text-slate-700 mb-3 text-sm flex items-center">
                <Layout className="w-4 h-4 mr-2" />
                Flujo de Trabajo
              </h3>
              <ol className="space-y-3">
                {[
                  "Pega tus historias de usuario o sube un PDF.",
                  "Presiona Generar para activar Gemini AI.",
                  "Edita, elimina o añade casos manualmente.",
                  "Exporta a Jira (CSV o API directa)."
                ].map((step, i) => (
                  <li key={i} className="flex items-start text-sm text-slate-600">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white border border-slate-300 flex items-center justify-center text-[10px] font-bold mr-2 mt-0.5 shadow-sm">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-7 flex flex-col h-full">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Resultados</h2>
                <p className="text-sm text-slate-500">
                  {testCases.length} {testCases.length === 1 ? 'caso generado' : 'casos generados'}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsJiraModalOpen(true)}
                  disabled={testCases.length === 0}
                  className={`px-4 py-2.5 text-sm font-medium rounded-lg flex items-center transition-all shadow-sm border
                    ${testCases.length === 0
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                      : 'bg-white text-[#0052CC] border-[#0052CC]/20 hover:bg-[#0052CC]/5 hover:border-[#0052CC]/40'}`}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Exportar a Jira
                </button>
                <button
                  onClick={handleExportCSV}
                  disabled={testCases.length === 0}
                  className={`px-4 py-2.5 text-sm font-medium text-white rounded-lg flex items-center transition-all shadow-sm
                    ${testCases.length === 0 ? 'bg-slate-300 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-md'}`}
                >
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 pb-20 custom-scrollbar">
              {testCases.length === 0 ? (
                <div className="h-96 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-white/50">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <Sparkles className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-lg font-medium text-slate-600">Sin casos de prueba</p>
                  <p className="text-sm mt-1 max-w-xs text-center">
                    Ingresa los requisitos a la izquierda para comenzar a generar.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {testCases.map((tc) => (
                    <TestCaseCard
                      key={tc.id}
                      testCase={tc}
                      onDelete={handleDelete}
                      onUpdate={handleUpdate}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
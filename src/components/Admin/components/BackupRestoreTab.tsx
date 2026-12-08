import React, { useState } from 'react';
import { Download, Upload, Database, ShieldAlert, CheckCircle2, FileJson, AlertTriangle } from 'lucide-react';

interface BackupRestoreTabProps {
  isAdminUser: boolean;
  onExportBackup: () => void;
  onImportBackup: (jsonStr: string) => boolean;
}

export const BackupRestoreTab: React.FC<BackupRestoreTabProps> = ({
  isAdminUser,
  onExportBackup,
  onImportBackup
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFileContent, setSelectedFileContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedFileContent(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleApplyRestore = () => {
    if (!selectedFileContent) return;
    if (window.confirm('ATENÇÃO: Restaurar este backup substituirá as configurações e dados operacionais atuais. Deseja prosseguir?')) {
      const ok = onImportBackup(selectedFileContent);
      if (ok) {
        setSelectedFileContent(null);
        setFileName(null);
      }
    }
  };

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-8">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
        <div className="flex items-center space-x-3">
          <Database className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Gestão de Backups e Restauração de Dados</h2>
            <p className="text-xs text-[#A0A0A0]">Exportação completa em formato JSON, restauração sob demanda e arquitetura automatizada.</p>
          </div>
        </div>
      </div>

      {/* Grid: Manual Backup & Export */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card 1: Gerar e Exportar Backup */}
        <div className="bg-[#0B0B0B] border border-[#222222] p-6 rounded-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="p-3 bg-[#C9A227]/10 border border-[#C9A227]/20 w-fit rounded-xl text-[#C9A227]">
              <Download className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white">Criar e Exportar Backup Completo</h3>
            <p className="text-xs text-[#A0A0A0] leading-relaxed">
              Gera um arquivo JSON autocontido trazendo todas as configurações da empresa, regras operacionais, turmas, alertas e usuários.
            </p>
          </div>

          <button
            onClick={onExportBackup}
            disabled={!isAdminUser}
            className="w-full flex items-center justify-center space-x-2 py-3 bg-[#C9A227] hover:bg-[#D4AC2B] text-[#0B0B0B] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-[#C9A227]/10 disabled:opacity-50 mt-4"
          >
            <Download className="w-4 h-4" />
            <span>Gerar Backup em JSON</span>
          </button>
        </div>

        {/* Card 2: Restaurar de Arquivo JSON */}
        <div className="bg-[#0B0B0B] border border-[#222222] p-6 rounded-xl space-y-4">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 w-fit rounded-xl text-amber-400">
            <Upload className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white">Restaurar Backup do Sistema</h3>
          <p className="text-xs text-[#A0A0A0] leading-relaxed">
            Selecione um arquivo de backup `.json` gerado anteriormente para aplicar as configurações salvas.
          </p>

          <div className="border-2 border-dashed border-[#222222] hover:border-[#C9A227]/50 rounded-xl p-4 text-center space-y-2 transition-all">
            <input
              type="file"
              accept=".json"
              onChange={handleFileChange}
              disabled={!isAdminUser}
              id="backup-file-input"
              className="hidden"
            />
            <label 
              htmlFor="backup-file-input"
              className="cursor-pointer block space-y-1"
            >
              <FileJson className="w-8 h-8 text-[#555] mx-auto" />
              <div className="text-xs font-bold text-white">
                {fileName ? fileName : 'Clique para selecionar o arquivo .json'}
              </div>
              <p className="text-[10px] text-[#7A7A7A]">Apenas arquivos de backup compatíveis da NEXUS</p>
            </label>
          </div>

          {selectedFileContent && (
            <button
              onClick={handleApplyRestore}
              disabled={!isAdminUser}
              className="w-full flex items-center justify-center space-x-2 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-rose-500/20"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Confirmar e Restaurar Dados</span>
            </button>
          )}
        </div>

      </div>

      {/* Arquitetura de Backup Automático Futuro */}
      <div className="pt-4 border-t border-[#222222] p-5 bg-[#0B0B0B] rounded-xl border border-[#222222] space-y-3">
        <div className="flex items-center space-x-2 text-xs font-bold text-[#C9A227] uppercase font-mono">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Arquitetura Pronta para Backup Automático na Nuvem</span>
        </div>
        <p className="text-xs text-[#A0A0A0] leading-relaxed">
          O NEXUS v2.1 foi estruturado com barramento de eventos desacoplado (`EventBus`) e serviço de snapshot diário. Quando integrado ao Cloud Run e Cloud Storage / Firebase, os snapshots serão transmitidos automaticamente com zero downtime.
        </p>
      </div>

    </div>
  );
};

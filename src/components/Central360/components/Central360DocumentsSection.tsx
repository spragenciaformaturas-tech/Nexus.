import React from 'react';
import { FileText, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { Documento } from '../../../types';

interface Central360DocumentsSectionProps {
  documents?: Documento[];
  totalDocumentos: number;
  signedDocumentos: number;
  pendingDocumentos: number;
}

export const Central360DocumentsSection: React.FC<Central360DocumentsSectionProps> = ({
  documents = [],
  totalDocumentos,
  signedDocumentos,
  pendingDocumentos
}) => {
  const statusBadges: Record<string, { label: string; style: string }> = {
    signed: { label: 'Assinado', style: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    sent: { label: 'Enviado', style: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    pending: { label: 'Pendente', style: 'bg-rose-500/10 text-rose-400 border-rose-500/20' }
  };

  const typeLabels: Record<string, string> = {
    contrato: 'Minuta de Contrato',
    estatuto: 'Estatuto Social',
    adesao: 'Termo de Adesão',
    fornecedor: 'Contrato Fornecedor'
  };

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-xl p-5 shadow-lg text-white">
      <div className="flex items-center justify-between pb-3 border-b border-[#222222] mb-4">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-[#C9A227]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
            Situação Documental & Minutas
          </h3>
        </div>
        <div className="flex items-center space-x-2 text-[10px] font-mono">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
            {signedDocumentos}/{totalDocumentos} Assinados
          </span>
          {pendingDocumentos > 0 && (
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
              {pendingDocumentos} Pendentes
            </span>
          )}
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="py-6 text-center text-[#A0A0A0] text-xs font-mono">
          Nenhum documento registrado para esta comissão.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {documents.map((doc) => {
            const badge = statusBadges[doc.status] || statusBadges.pending;
            return (
              <div key={doc.id} className="p-3 bg-[#0B0B0B] border border-[#222222] rounded-lg text-xs flex items-center justify-between gap-3 hover:border-[#C9A227]/30 transition-all">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-[#171717] rounded-lg border border-[#222222] text-[#C9A227]">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">{doc.name}</span>
                    <span className="text-[10px] font-mono text-[#A0A0A0]">
                      {typeLabels[doc.type] || doc.type} • Vencimento: {doc.dueDate}
                    </span>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase font-bold border shrink-0 ${badge.style}`}>
                  {badge.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { History, Search, Shield, Filter, Clock, UserCheck } from 'lucide-react';
import { AuditLogEntry } from '../types/adminTypes';

interface AuditLogsTabProps {
  logs: AuditLogEntry[];
}

export const AuditLogsTab: React.FC<AuditLogsTabProps> = ({ logs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('todos');

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.usuario.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.acao.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.detalhes || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesModule = selectedModule === 'todos' || log.modulo === selectedModule;

    return matchesSearch && matchesModule;
  });

  const modulesList = Array.from(new Set(logs.map(l => l.modulo)));

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#222222]">
        <div className="flex items-center space-x-3">
          <History className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Trilha de Auditoria Imutável (Audit Logs)</h2>
            <p className="text-xs text-[#A0A0A0]">Histórico em tempo real de todas as ações administrativas, alterações de permissão e backups.</p>
          </div>
        </div>

        <span className="text-[10px] font-mono font-bold bg-[#0B0B0B] text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-xl self-start sm:self-auto">
          ● Modificações Imutáveis via EventBus
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#555]" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por usuário, ação ou palavra-chave..."
            className="w-full pl-10 pr-4 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227]"
          />
        </div>

        <div className="relative w-full sm:w-48">
          <Filter className="w-4 h-4 absolute left-3 top-3 text-[#555]" />
          <select
            value={selectedModule}
            onChange={e => setSelectedModule(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0B0B0B] border border-[#222222] rounded-xl text-xs text-white focus:outline-none focus:border-[#C9A227]"
          >
            <option value="todos">Todos os Módulos</option>
            {modulesList.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-x-auto overflow-y-auto max-h-[520px] nexus-scrollbar">
        <table className="w-full min-w-[760px] text-left text-xs text-[#A0A0A0]">
          <thead className="bg-[#0B0B0B] text-[#7A7A7A] uppercase font-mono text-[10px] border-b border-[#222222]">
            <tr>
              <th className="py-3 px-4">Data / Hora</th>
              <th className="py-3 px-4">Usuário / Responsável</th>
              <th className="py-3 px-4">Ação Executada</th>
              <th className="py-3 px-4">Módulo</th>
              <th className="py-3 px-4">Valor Antigo → Valor Novo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222222]">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-[#555] font-mono">
                  Nenhum registro de auditoria encontrado para os filtros informados.
                </td>
              </tr>
            ) : (
              filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-[#1C1C1C] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-[10px] text-white whitespace-nowrap">
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-3 h-3 text-[#C9A227]" />
                      <span>{new Date(log.data).toLocaleString('pt-BR')}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <UserCheck className="w-3.5 h-3.5 text-[#A0A0A0]" />
                      <span>{log.usuario}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#C9A227]">
                    {log.acao}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-[10px] text-[#A0A0A0]">
                    <span className="bg-[#0B0B0B] border border-[#333333] px-2 py-0.5 rounded">
                      {log.modulo}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-[11px]">
                    {log.valorAntigo || log.valorNovo ? (
                      <div className="font-mono text-[10px] space-x-1">
                        <span className="text-rose-400/80">{log.valorAntigo || '-'}</span>
                        <span className="text-[#555]">→</span>
                        <span className="text-emerald-400 font-bold">{log.valorNovo || '-'}</span>
                      </div>
                    ) : (
                      <span className="text-[#7A7A7A]">{log.detalhes || '-'}</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

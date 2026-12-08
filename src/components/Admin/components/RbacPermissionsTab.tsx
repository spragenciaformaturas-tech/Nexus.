import React from 'react';
import { ShieldCheck, Lock, CheckCircle2, XCircle, Info, ShieldAlert } from 'lucide-react';
import { UserRole } from '../../../core/auth/types';
import { getRoleBadgeInfo } from '../../../core/auth';

interface RbacPermissionsTabProps {
  isAdminUser: boolean;
}

interface RbacPermissionRow {
  module: string;
  description: string;
  admin: boolean;
  diretor: boolean;
  consultor: boolean;
  operacional: boolean;
  financeiro: boolean;
}

export const RbacPermissionsTab: React.FC<RbacPermissionsTabProps> = ({ isAdminUser }) => {
  const permissionsMatrix: RbacPermissionRow[] = [
    {
      module: 'Executive Dashboard',
      description: 'Acesso ao Painel Executivo Operacional de Alertas e KPIs Globais.',
      admin: true,
      diretor: true,
      consultor: true,
      operacional: true,
      financeiro: true,
    },
    {
      module: 'Módulo Comercial',
      description: 'Visualização do Funil de Vendas, Projeções e Fechamento de Negócios.',
      admin: true,
      diretor: true,
      consultor: true,
      operacional: false,
      financeiro: true,
    },
    {
      module: 'Workspace de Turmas',
      description: 'Gestão de Jornada Kanban, Turmas Críticas, Checklists e Documentos.',
      admin: true,
      diretor: true,
      consultor: true,
      operacional: true,
      financeiro: true,
    },
    {
      module: 'Financeiro & Comissões',
      description: 'Acesso a valores de contrato, repasses, margens e comissões do time.',
      admin: true,
      diretor: true,
      consultor: false,
      operacional: false,
      financeiro: true,
    },
    {
      module: 'Edição de Comissões',
      description: 'Permissão para criar, alterar percentuais ou excluir regras financeiras.',
      admin: true,
      diretor: false,
      consultor: false,
      operacional: false,
      financeiro: true,
    },
    {
      module: 'Planejamento & Agenda',
      description: 'Gestão de Reuniões, Calendário Acadêmico e Períodos de Justificativas.',
      admin: true,
      diretor: true,
      consultor: true,
      operacional: true,
      financeiro: true,
    },
    {
      module: 'Gestão de Deslocamentos',
      description: 'Lançamento e aprovação de frotas, viagens e reembolsos de km.',
      admin: true,
      diretor: true,
      consultor: true,
      operacional: true,
      financeiro: true,
    },
    {
      module: 'Administração da Plataforma',
      description: 'Acesso exclusivo ao Módulo Admin, Backup, Auditoria e Usuários.',
      admin: true,
      diretor: false,
      consultor: false,
      operacional: false,
      financeiro: false,
    },
  ];

  const roles: { role: UserRole; title: string; desc: string }[] = [
    { role: 'ADMIN', title: 'Administrador (ADMIN)', desc: 'Acesso Irrestrito Global. Responsável por configurações, backups e usuários.' },
    { role: 'DIRETOR', title: 'Diretor (DIRETOR)', desc: 'Supervisão Executiva, BI de Resultados e Planejamento Estratégico.' },
    { role: 'CONSULTOR_COMERCIAL', title: 'Consultor Comercial', desc: 'Atendimento de Comissões, Propostas e Negociações do Funil de Vendas.' },
    { role: 'OPERACIONAL', title: 'Operacional / Logística', desc: 'Execução de Eventos, Checklists, Viagens e Acompanhamento de Prazos.' },
    { role: 'FINANCEIRO', title: 'Financeiro & Contas', desc: 'Auditoria Fiscal, Fundo de Garantia e Apuração de Comissões.' },
  ];

  return (
    <div className="bg-[#171717] border border-[#222222] rounded-2xl p-6 shadow-xl space-y-8">
      
      {/* Tab Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#222222]">
        <div className="flex items-center space-x-3">
          <ShieldCheck className="w-5 h-5 text-[#C9A227]" />
          <div>
            <h2 className="text-base font-bold text-white">Matriz de Perfis e Permissões RBAC</h2>
            <p className="text-xs text-[#A0A0A0]">Regras puras de controle de acesso aos módulos e funcionalidades do NEXUS.</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-[10px] font-mono bg-[#0B0B0B] border border-[#333333] px-3 py-1.5 rounded-xl text-[#C9A227]">
          <Info className="w-3.5 h-3.5" />
          <span>Matriz Rígida de Segurança v2.0</span>
        </div>
      </div>

      {/* Role Descriptions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roles.map(r => {
          const info = getRoleBadgeInfo(r.role);
          return (
            <div key={r.role} className="bg-[#0B0B0B] border border-[#222222] p-4 rounded-xl space-y-2">
              <span className={`inline-block text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-bold ${info.colorClass}`}>
                {info.label}
              </span>
              <h3 className="text-xs font-bold text-white font-sans">{r.title}</h3>
              <p className="text-[11px] text-[#A0A0A0] leading-relaxed">{r.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Permissions Matrix Table */}
      <div className="pt-4 border-t border-[#222222] space-y-4">
        <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
          Matriz de Acesso aos Módulos do Sistema
        </h3>

        <div className="overflow-x-auto overflow-y-auto max-h-[520px] nexus-scrollbar">
          <table className="w-full min-w-[760px] text-left text-xs text-[#A0A0A0]">
            <thead className="bg-[#0B0B0B] text-[#7A7A7A] uppercase font-mono text-[10px] border-b border-[#222222]">
              <tr>
                <th className="py-3 px-4">Módulo / Funcionalidade</th>
                <th className="py-3 px-4 text-center">ADMIN</th>
                <th className="py-3 px-4 text-center">DIRETOR</th>
                <th className="py-3 px-4 text-center">COMERCIAL</th>
                <th className="py-3 px-4 text-center">OPERACIONAL</th>
                <th className="py-3 px-4 text-center">FINANCEIRO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222222]">
              {permissionsMatrix.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#1C1C1C] transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-white">{row.module}</div>
                    <div className="text-[10px] text-[#7A7A7A] mt-0.5">{row.description}</div>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    {row.admin ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500/40 mx-auto" />
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    {row.diretor ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500/40 mx-auto" />
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    {row.consultor ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500/40 mx-auto" />
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    {row.operacional ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500/40 mx-auto" />
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    {row.financeiro ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500/40 mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

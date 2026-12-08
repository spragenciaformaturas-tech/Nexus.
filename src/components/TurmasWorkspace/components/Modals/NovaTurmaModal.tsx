import React, { useState } from 'react';
import { Comissao, Phase, Faculdade } from '../../types/types';
import { X, PlusCircle } from 'lucide-react';
import { DEFAULT_BONUS_RULES } from '../../../../utils/commissionCalcs';

interface NovaTurmaModalProps {
  isOpen: boolean;
  onClose: () => void;
  faculdades: Faculdade[];
  onSubmit: (data: Omit<Comissao, 'id'>) => void;
}

export const NovaTurmaModal: React.FC<NovaTurmaModalProps> = ({
  isOpen,
  onClose,
  faculdades,
  onSubmit
}) => {
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [university, setUniversity] = useState('');
  const [cidade, setCidade] = useState('');
  const [graduationYear, setGraduationYear] = useState(2028);
  const [phase, setPhase] = useState<Phase>('prospeccao');
  const [projectValue, setProjectValue] = useState(500000);
  const [totalStudentsExpected, setTotalStudentsExpected] = useState(50);
  const [commissionPercent, setCommissionPercent] = useState(10);
  const [membershipGoal, setMembershipGoal] = useState(70);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !course || !university) return;

    onSubmit({
      name,
      course,
      university,
      cidade,
      graduationYear: Number(graduationYear),
      phase,
      fundraisingGoal: Number(projectValue),
      currentFundraised: 0,
      studentCount: 0,
      totalStudentsExpected: Number(totalStudentsExpected),
      statusAlert: 'green',
      lastContactDate: new Date().toISOString().split('T')[0],
      nextContactDate: new Date().toISOString().split('T')[0],
      contactFrequencyDays: 7,
      projectValue: Number(projectValue),
      commissionPercent: Number(commissionPercent),
      membershipGoal: Number(membershipGoal),
      currentMembershipPercent: 0,
      commissionStatus: 'prevista',
      bonusRules: DEFAULT_BONUS_RULES,
      documents: [
        { id: `doc_1_${Date.now()}`, name: 'Minuta Padrão de Contrato', type: 'contrato', status: 'pending', dueDate: '' },
        { id: `doc_2_${Date.now()}`, name: 'Estatuto Social da Comissão', type: 'estatuto', status: 'pending', dueDate: '' }
      ],
      checklists: [
        {
          id: `chk_1_${Date.now()}`,
          title: 'Primeiros Passos da Comissão',
          items: [
            { id: `chk_i1_${Date.now()}`, text: 'Apresentação comercial realizada', done: false },
            { id: `chk_i2_${Date.now()}`, text: 'Coleta de contatos dos representantes', done: false }
          ]
        }
      ]
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#171717] border border-[#2A2A2A] rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        <div className="flex justify-between items-center pb-3 border-b border-[#2A2A2A]">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Cadastrar Nova Turma / Comissão
          </h3>
          <button onClick={onClose} className="text-[#7A7A7A] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Nome da Turma</label>
              <input
                type="text"
                required
                placeholder="Ex: Medicina UNICAMP 2028"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Curso</label>
              <input
                type="text"
                required
                placeholder="Ex: Medicina"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Universidade / IES</label>
              <input
                type="text"
                required
                placeholder="Ex: UNICAMP"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Cidade</label>
              <input
                type="text"
                placeholder="Ex: Campinas / SP"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Ano de Formatura</label>
              <input
                type="number"
                required
                value={graduationYear}
                onChange={(e) => setGraduationYear(Number(e.target.value))}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Valor do Projeto (R$)</label>
              <input
                type="number"
                value={projectValue}
                onChange={(e) => setProjectValue(Number(e.target.value))}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-[#7A7A7A] uppercase mb-1">Formandos Esperados</label>
              <input
                type="number"
                value={totalStudentsExpected}
                onChange={(e) => setTotalStudentsExpected(Number(e.target.value))}
                className="w-full bg-[#0B0B0B] border border-[#2A2A2A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C9A227]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#2A2A2A] flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#0B0B0B] hover:bg-[#2A2A2A] text-[#7A7A7A] hover:text-white font-mono text-xs rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#C9A227] hover:bg-[#B8860B] text-black font-mono font-bold text-xs rounded-xl uppercase transition-all shadow-lg flex items-center cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 mr-1.5" /> Salvar Turma
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

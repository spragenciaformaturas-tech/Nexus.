import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, X, School, Users, MapPin, Calendar, CheckSquare, Car, 
  ChevronRight, Sparkles, Building2, UserCheck, ArrowUpRight
} from 'lucide-react';
import { Comissao, Faculdade, Tarefa, Reuniao } from '../types';
import { DeslocamentosService } from './GestaoDeslocamentos';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  comissoes: Comissao[];
  faculdades: Faculdade[];
  tarefas: Tarefa[];
  reunioes: Reuniao[];
  onNavigate: (tab: string, arg?: any) => void;
}

interface SearchResult {
  id: string;
  category: 'turma' | 'faculdade' | 'consultor' | 'cidade' | 'viagem' | 'reuniao' | 'tarefa';
  title: string;
  subtitle: string;
  badge: string;
  targetTab: string;
  navArg?: any;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  comissoes,
  faculdades,
  tarefas,
  reunioes,
  onNavigate
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open triggered from parent or global handler
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus input on modal open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Load trips from DeslocamentosService
  const viagens = useMemo(() => {
    try {
      return DeslocamentosService.getViagens();
    } catch {
      return [];
    }
  }, [isOpen]);

  // Generate indexed items
  const results = useMemo<SearchResult[]>(() => {
    if (!query || query.trim().length < 2) return [];

    const q = query.toLowerCase().trim();
    const list: SearchResult[] = [];

    // 1. Search Turmas / Comissões
    comissoes.forEach(c => {
      const match = 
        c.name.toLowerCase().includes(q) ||
        (c.courseName && c.courseName.toLowerCase().includes(q)) ||
        (c.city && c.city.toLowerCase().includes(q)) ||
        (c.code && c.code.toLowerCase().includes(q));

      if (match) {
        list.push({
          id: `turma_${c.id}`,
          category: 'turma',
          title: c.name,
          subtitle: `${c.courseName || 'Curso não informado'} • ${c.city || 'Cidade N/D'} - ${c.state || 'PR'}`,
          badge: 'Turma',
          targetTab: 'turmas',
          navArg: c.id
        });
      }
    });

    // 2. Search Faculdades / Instituições
    faculdades.forEach(f => {
      const match = f.name.toLowerCase().includes(q) || (f.city && f.city.toLowerCase().includes(q));
      if (match) {
        list.push({
          id: `faculdade_${f.id}`,
          category: 'faculdade',
          title: f.name,
          subtitle: `Instituição de Ensino • ${f.city || 'PR'}`,
          badge: 'Instituição',
          targetTab: 'configuracoes'
        });
      }
    });

    // 3. Search Consultores / Responsaveis
    const consultoresSet = new Set<string>();
    comissoes.forEach(c => {
      if (c.consultorName && c.consultorName.toLowerCase().includes(q)) {
        if (!consultoresSet.has(c.consultorName)) {
          consultoresSet.add(c.consultorName);
          list.push({
            id: `consultor_${c.consultorName}`,
            category: 'consultor',
            title: c.consultorName,
            subtitle: `Consultor Responsável • Atua na turma ${c.name}`,
            badge: 'Consultor',
            targetTab: 'central360',
            navArg: c.id
          });
        }
      }
    });

    // 4. Search Cidades
    const cidadesSet = new Set<string>();
    comissoes.forEach(c => {
      if (c.city && c.city.toLowerCase().includes(q) && !cidadesSet.has(c.city.toLowerCase())) {
        cidadesSet.add(c.city.toLowerCase());
        list.push({
          id: `cidade_${c.city}`,
          category: 'cidade',
          title: c.city,
          subtitle: `Polo Operacional - Estado do ${c.state || 'PR'}`,
          badge: 'Cidade',
          targetTab: 'deslocamentos'
        });
      }
    });

    // 5. Search Viagens de Deslocamento
    viagens.forEach(v => {
      const match = 
        v.cidade.toLowerCase().includes(q) ||
        (v.instituicao && v.instituicao.toLowerCase().includes(q)) ||
        (v.observacoes && v.observacoes.toLowerCase().includes(q)) ||
        v.motivo.toLowerCase().includes(q);

      if (match) {
        list.push({
          id: `viagem_${v.id}`,
          category: 'viagem',
          title: `Viagem: ${v.cidade} (${v.distanciaKmIda} km)`,
          subtitle: `Data: ${v.data} • Motivo: ${v.motivo} ${v.instituicao ? `• ${v.instituicao}` : ''}`,
          badge: 'Deslocamento',
          targetTab: 'deslocamentos'
        });
      }
    });

    // 6. Search Reuniões
    reunioes.forEach(r => {
      const match = 
        r.title.toLowerCase().includes(q) ||
        (r.location && r.location.toLowerCase().includes(q)) ||
        (r.summary && r.summary.toLowerCase().includes(q));

      if (match) {
        const comissao = comissoes.find(c => c.id === r.linkedComissaoId);
        list.push({
          id: `reuniao_${r.id}`,
          category: 'reuniao',
          title: r.title,
          subtitle: `Compromisso • ${r.dateTime.split('T')[0]} • ${comissao ? comissao.name : 'Geral'}`,
          badge: 'Reunião',
          targetTab: 'planejamento'
        });
      }
    });

    // 7. Search Tarefas
    tarefas.forEach(t => {
      const match = 
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q));

      if (match) {
        list.push({
          id: `tarefa_${t.id}`,
          category: 'tarefa',
          title: t.title,
          subtitle: `Tarefa ${t.done ? '(Concluída)' : '(Pendente)'} • Vencimento: ${t.dueDate}`,
          badge: 'Tarefa',
          targetTab: 'planejamento'
        });
      }
    });

    return list.slice(0, 15); // Return top 15 matches
  }, [query, comissoes, faculdades, tarefas, reunioes, viagens]);

  if (!isOpen) return null;

  const handleSelect = (result: SearchResult) => {
    onNavigate(result.targetTab, result.navArg);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const getCategoryIcon = (category: SearchResult['category']) => {
    switch (category) {
      case 'turma': return <Users className="w-4 h-4 text-[#C9A227]" />;
      case 'faculdade': return <School className="w-4 h-4 text-[#0F4C81]" />;
      case 'consultor': return <UserCheck className="w-4 h-4 text-emerald-400" />;
      case 'cidade': return <MapPin className="w-4 h-4 text-purple-400" />;
      case 'viagem': return <Car className="w-4 h-4 text-amber-400" />;
      case 'reuniao': return <Calendar className="w-4 h-4 text-cyan-400" />;
      case 'tarefa': return <CheckSquare className="w-4 h-4 text-indigo-400" />;
      default: return <Building2 className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0B0B]/80 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4 animate-in fade-in duration-200">
      
      {/* Backdrop click */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div 
        className="relative w-full max-w-2xl bg-[#121212] border border-[#222222] rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[80vh]"
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Header */}
        <div className="p-4 border-b border-[#222222] flex items-center space-x-3 bg-[#181818]">
          <Search className="w-5 h-5 text-[#C9A227] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Pesquisar turmas, faculdades, consultores, cidades, viagens, reuniões..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-[#7A7A7A] focus:outline-none font-sans"
          />
          {query && (
            <button 
              onClick={() => setQuery('')}
              className="text-[#7A7A7A] hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-[#7A7A7A] bg-[#0B0B0B] border border-[#2A2A2A] rounded font-bold uppercase">
            ESC para fechar
          </span>
        </div>

        {/* Suggestions / Results */}
        <div className="overflow-y-auto p-3 space-y-1 divide-y divide-[#1A1A1A]">
          {query.trim().length < 2 ? (
            <div className="py-12 px-6 text-center text-[#7A7A7A]">
              <Sparkles className="w-8 h-8 text-[#C9A227]/40 mx-auto mb-3 animate-pulse" />
              <p className="text-xs font-semibold text-slate-300">Busca Inteligente NEXUS v2.3</p>
              <p className="text-[11px] text-[#7A7A7A] mt-1">
                Digite pelo menos 2 caracteres para pesquisar instantaneamente em toda a plataforma.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-[10px] font-mono text-[#A0A0A0]">
                <span className="px-2 py-0.5 bg-[#181818] border border-[#262626] rounded">Ex: UEM</span>
                <span className="px-2 py-0.5 bg-[#181818] border border-[#262626] rounded">Ex: Curitiba</span>
                <span className="px-2 py-0.5 bg-[#181818] border border-[#262626] rounded">Ex: Medicina</span>
                <span className="px-2 py-0.5 bg-[#181818] border border-[#262626] rounded">Ex: Amanda</span>
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 px-6 text-center text-[#7A7A7A]">
              <p className="text-xs font-semibold text-slate-300">Nenhum resultado encontrado</p>
              <p className="text-[11px] text-[#7A7A7A] mt-1">
                Não encontramos correspondências para "<span className="text-[#C9A227]">{query}</span>".
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected ? 'bg-[#C9A227]/10 border border-[#C9A227]/30' : 'hover:bg-[#181818] border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <div className={`p-2 rounded-lg border ${
                      isSelected ? 'bg-[#C9A227]/20 border-[#C9A227]/40' : 'bg-[#0B0B0B] border-[#222222]'
                    }`}>
                      {getCategoryIcon(item.category)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-slate-100 truncate group-hover:text-[#C9A227] transition-colors">
                          {item.title}
                        </span>
                        <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#1A1A1A] text-[#C9A227] border border-[#2A2A2A] shrink-0">
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#7A7A7A] truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0 pl-3">
                    <span className="text-[10px] font-mono text-[#7A7A7A] opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline">
                      Acessar
                    </span>
                    <ArrowUpRight className={`w-4 h-4 ${isSelected ? 'text-[#C9A227]' : 'text-[#7A7A7A] group-hover:text-white'}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-[#222222] bg-[#0E0E0E] flex items-center justify-between text-[10px] font-mono text-[#7A7A7A]">
          <div className="flex items-center space-x-3">
            <span>↑↓ para navegar</span>
            <span>↵ para selecionar</span>
          </div>
          <span>NEXUS v2.3 Global Search</span>
        </div>

      </div>
    </div>
  );
};

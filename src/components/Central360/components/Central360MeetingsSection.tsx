import React from 'react';
import { Calendar, Video, Users, MapPin, Clock } from 'lucide-react';
import { Reuniao } from '../../../types';

interface Central360MeetingsSectionProps {
  meetings: Reuniao[];
}

export const Central360MeetingsSection: React.FC<Central360MeetingsSectionProps> = ({ meetings }) => {
  return (
    <div className="bg-[#171717] border border-[#222222] rounded-xl p-5 shadow-lg text-white">
      <div className="flex items-center justify-between pb-3 border-b border-[#222222] mb-4">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-[#C9A227]" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
            Próximos Compromissos & Agenda
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#A0A0A0] bg-[#0B0B0B] px-2 py-0.5 rounded border border-[#222222]">
          {meetings.length} Agendados
        </span>
      </div>

      {meetings.length === 0 ? (
        <div className="py-6 text-center text-[#A0A0A0] text-xs font-mono">
          Nenhum compromisso agendado com a comissão.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {meetings.map((m) => {
            const [dateStr, timeStr] = m.dateTime.split('T');
            return (
              <div key={m.id} className="p-3 bg-[#0B0B0B] border border-[#222222] rounded-lg text-xs space-y-1.5 hover:border-[#C9A227]/30 transition-all">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{m.title}</span>
                  <span className="bg-[#C9A227]/10 text-[#C9A227] border border-[#C9A227]/30 px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold shrink-0">
                    {m.type === 'meet' ? 'Google Meet' : 'Presencial'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#A0A0A0] font-mono">
                  <span className="flex items-center space-x-1 text-white">
                    <Clock className="w-3 h-3 text-[#C9A227]" />
                    <span>{dateStr} às {timeStr || '14:00'}</span>
                  </span>

                  {m.locationOrLink && (
                    <span className="flex items-center space-x-1 truncate max-w-xs">
                      <MapPin className="w-3 h-3 text-[#A0A0A0]" />
                      <span className="truncate">{m.locationOrLink}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

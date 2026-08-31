import React, { useState } from 'react';
import type { Deviz, DevizStatus } from '../types/deviz';
import { X, Search, Clock, FileText, Trash2, Copy, Send, Download, Upload, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatDateRomanian } from '../utils/formatters';
import { openWhatsApp } from '../utils/whatsapp';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  devize: Deviz[];
  currentDevizId: string;
  onSelectDeviz: (deviz: Deviz) => void;
  onDuplicateDeviz: (deviz: Deviz) => void;
  onDeleteDeviz: (id: string) => void;
  onImportDevize: (importedList: Deviz[]) => void;
}

const STATUS_LABELS: Record<DevizStatus, { label: string; color: string }> = {
  ciorna: { label: 'Ciornă', color: 'bg-slate-100 text-slate-700 border-slate-300' },
  trimis: { label: 'Trimis Client', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  acceptat: { label: 'Acceptat', color: 'bg-emerald-50 text-emerald-700 border-emerald-300' },
  refuzat: { label: 'Refuzat', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  finalizat: { label: 'Lucrare Finalizată', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  incasat: { label: 'Încasat', color: 'bg-amber-50 text-amber-700 border-amber-300' },
};

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  devize,
  currentDevizId,
  onSelectDeviz,
  onDuplicateDeviz,
  onDeleteDeviz,
  onImportDevize,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  if (!isOpen) return null;

  const filteredDevize = devize.filter((d) => {
    const matchesSearch =
      d.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.client.cif && d.client.cif.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (d.details && d.details.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExportBackup = () => {
    const dataStr = JSON.stringify(devize, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_devize_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            onImportDevize(parsed);
            alert(`S-au importat cu succes ${parsed.length} devize!`);
          } else {
            alert('Fișierul nu are formatul valid de devize.');
          }
        } catch {
          alert('Eroare la citirea fișierului de backup.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Istoric & Gestiune Devize</h2>
              <p className="text-xs text-slate-500">
                Toate devizele salvate local ({devize.length} în total)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SEARCH & FILTER BAR */}
        <div className="p-4 border-b border-slate-100 space-y-3 bg-white">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Caută după număr deviz, client sau CIF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportBackup}
                title="Descarcă fișier de siguranță cu toate devizele"
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> Export Backup
              </button>
              <label
                title="Restaurează devize dintr-un fișier backup JSON"
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" /> Import Backup
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* STATUS PILLS */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Toate ({devize.length})
            </button>
            {Object.entries(STATUS_LABELS).map(([statusKey, info]) => {
              const count = devize.filter((d) => d.status === statusKey).length;
              return (
                <button
                  key={statusKey}
                  onClick={() => setStatusFilter(statusKey)}
                  className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer flex items-center gap-1 ${
                    statusFilter === statusKey
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {info.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* LIST OF DEVIZE */}
        <div className="overflow-y-auto p-4 space-y-2 flex-1 bg-slate-50/50">
          {filteredDevize.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm">
              <FileText className="w-12 h-12 mx-auto text-slate-300 mb-2" />
              Nu există niciun deviz care să corespundă criteriilor.
            </div>
          ) : (
            filteredDevize.map((deviz) => {
              const isSelected = deviz.id === currentDevizId;
              const totalAmount = deviz.items.reduce(
                (sum, it) => sum + (Number(it.total) || 0),
                0
              );
              const statusInfo = STATUS_LABELS[deviz.status] || STATUS_LABELS.ciorna;

              return (
                <div
                  key={deviz.id}
                  className={`p-4 rounded-xl border transition-all bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-amber-500 shadow-md ring-1 ring-amber-400/50'
                      : 'border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-black text-slate-900 text-base">
                        {deviz.number}
                      </span>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${statusInfo.color}`}
                      >
                        {statusInfo.label}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] bg-amber-500 text-white font-bold px-2 py-0.5 rounded flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Deschis acum
                        </span>
                      )}
                    </div>

                    <div className="font-semibold text-sm text-slate-800">
                      {deviz.client.name || 'Client fără nume'}
                    </div>

                    <div className="text-xs text-slate-500 flex items-center gap-3">
                      <span>Data: {formatDateRomanian(deviz.date)}</span>
                      <span>•</span>
                      <span>{deviz.items.length} articole/servicii</span>
                      {deviz.client.cif && (
                        <>
                          <span>•</span>
                          <span>CIF: {deviz.client.cif}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="text-left sm:text-right pr-2">
                      <div className="text-xs text-slate-400">Total Deviz</div>
                      <div className="font-extrabold text-base text-slate-900">
                        {formatCurrency(totalAmount)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          onSelectDeviz(deviz);
                          onClose();
                        }}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-xs"
                      >
                        Deschide
                      </button>

                      <button
                        onClick={() => onDuplicateDeviz(deviz)}
                        title="Duplică devizul ca unul nou"
                        className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => openWhatsApp(deviz)}
                        title="Trimite rezumat pe WhatsApp"
                        className="p-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer transition-colors"
                      >
                        <Send className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`Sigur doriți să ștergeți devizul ${deviz.number}?`)) {
                            onDeleteDeviz(deviz.id);
                          }
                        }}
                        title="Șterge deviz"
                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* FOOTER */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
          <span>{filteredDevize.length} devize afișate</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-lg font-medium transition-colors cursor-pointer"
          >
            Închide
          </button>
        </div>
      </div>
    </div>
  );
};

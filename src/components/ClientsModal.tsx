import React, { useState } from 'react';
import type { ClientProfile } from '../types/deviz';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Phone,
  MapPin,
  FileCheck,
  Save,
} from 'lucide-react';

interface ClientsModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: ClientProfile[];
  onSelectClient: (client: ClientProfile) => void;
  onSaveClient: (client: ClientProfile) => void;
  onDeleteClient: (id: string) => void;
}

export const ClientsModal: React.FC<ClientsModalProps> = ({
  isOpen,
  onClose,
  clients,
  onSelectClient,
  onSaveClient,
  onDeleteClient,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientProfile>({
    name: '',
    cif: '',
    regCom: '',
    address: '',
    phone: '',
    email: '',
    notes: '',
  });

  if (!isOpen) return null;

  const filteredClients = clients.filter((c) => {
    const term = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(term) ||
      (c.cif && c.cif.toLowerCase().includes(term)) ||
      (c.phone && c.phone.toLowerCase().includes(term)) ||
      (c.address && c.address.toLowerCase().includes(term))
    );
  });

  const handleStartAdd = () => {
    setEditingClient({
      id: `client-${Date.now()}`,
      name: '',
      cif: '',
      regCom: '',
      address: '',
      phone: '',
      email: '',
      notes: '',
      createdAt: new Date().toISOString(),
    });
    setIsEditing(true);
  };

  const handleStartEdit = (client: ClientProfile) => {
    setEditingClient({ ...client });
    setIsEditing(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient.name.trim()) return;

    onSaveClient(editingClient);
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Agendă Clienți & Beneficiari</h2>
              <p className="text-xs text-slate-500">
                Gestionează și alege rapid clienții pentru completare automată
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

        {/* CONTENT */}
        {isEditing ? (
          /* EDIT / ADD FORM */
          <form onSubmit={handleSaveForm} className="overflow-y-auto p-6 space-y-4 flex-1">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <h3 className="text-sm font-bold text-slate-800">
                {editingClient.id && clients.some((c) => c.id === editingClient.id)
                  ? 'Modifică Date Client'
                  : 'Adaugă Client Nou în Agendă'}
              </h3>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Înapoi la listă
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nume Client / Companie / Persoană Fizică *
                </label>
                <input
                  type="text"
                  required
                  value={editingClient.name}
                  onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })}
                  placeholder="ex: LOGICENT TLO S.R.L. sau Ionescu Dan"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  CIF / CUI / CNP
                </label>
                <input
                  type="text"
                  value={editingClient.cif}
                  onChange={(e) => setEditingClient({ ...editingClient, cif: e.target.value })}
                  placeholder="ex: RO36892857"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nr. Reg. Comerțului
                </label>
                <input
                  type="text"
                  value={editingClient.regCom || ''}
                  onChange={(e) => setEditingClient({ ...editingClient, regCom: e.target.value })}
                  placeholder="ex: J2017000004378"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Adresă Sediu / Locație Lucrări
                </label>
                <textarea
                  rows={2}
                  value={editingClient.address}
                  onChange={(e) => setEditingClient({ ...editingClient, address: e.target.value })}
                  placeholder="ex: Str. Stefan Cel Mare, Nr.11 B, Et.1, Vaslui"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Telefon de Contact (pentru WhatsApp)
                </label>
                <input
                  type="text"
                  value={editingClient.phone || ''}
                  onChange={(e) => setEditingClient({ ...editingClient, phone: e.target.value })}
                  placeholder="ex: 0750 123 456"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email (Opțional)
                </label>
                <input
                  type="email"
                  value={editingClient.email || ''}
                  onChange={(e) => setEditingClient({ ...editingClient, email: e.target.value })}
                  placeholder="ex: contact@client.ro"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notițe Interne despre Client (Opțional)
                </label>
                <input
                  type="text"
                  value={editingClient.notes || ''}
                  onChange={(e) => setEditingClient({ ...editingClient, notes: e.target.value })}
                  placeholder="ex: Bloc nou, etaj 3, preferă montaj de weekend"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Anulează
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" /> Salvează Clientul
              </button>
            </div>
          </form>
        ) : (
          /* CLIENTS LIST VIEW */
          <>
            {/* SEARCH & ACTIONS BAR */}
            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-2 justify-between items-center bg-white">
              <div className="relative w-full sm:max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Caută client după nume, CIF, telefon sau adresă..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                onClick={handleStartAdd}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Adaugă Client Nou
              </button>
            </div>

            {/* LIST */}
            <div className="overflow-y-auto p-4 space-y-2 flex-1 bg-slate-50/50">
              {filteredClients.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-sm space-y-3">
                  <Users className="w-12 h-12 mx-auto text-slate-300" />
                  <p>Nu există niciun client salvat.</p>
                  <button
                    onClick={handleStartAdd}
                    className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Adaugă Primul Client
                  </button>
                </div>
              ) : (
                filteredClients.map((client) => (
                  <div
                    key={client.id || client.name}
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-[65%]">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{client.name}</span>
                        {client.cif && (
                          <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 font-mono rounded">
                            CIF: {client.cif}
                          </span>
                        )}
                      </div>

                      {client.address && (
                        <div className="text-xs text-slate-500 flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                          <span className="line-clamp-1">{client.address}</span>
                        </div>
                      )}

                      {client.phone && (
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{client.phone}</span>
                        </div>
                      )}

                      {client.notes && (
                        <div className="text-[11px] text-slate-400 italic">
                          Notițe: {client.notes}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <button
                        onClick={() => {
                          onSelectClient(client);
                          onClose();
                        }}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        <FileCheck className="w-3.5 h-3.5" /> Alege în Deviz
                      </button>

                      <button
                        onClick={() => handleStartEdit(client)}
                        title="Modifică date client"
                        className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`Sigur doriți să ștergeți clientul "${client.name}" din agendă?`)) {
                            onDeleteClient(client.id || client.name);
                          }
                        }}
                        title="Șterge din agendă"
                        className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* FOOTER */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
              <span>{filteredClients.length} clienți în agendă</span>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-lg font-medium transition-colors cursor-pointer"
              >
                Închide
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

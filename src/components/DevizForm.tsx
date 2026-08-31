import React, { useState } from 'react';
import type { Deviz, DevizItem, DevizStatus, ClientProfile } from '../types/deviz';
import {
  Plus,
  Trash2,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Building2,
  Layers,
  FileText,
  Info,
  Users,
  BookmarkPlus,
  Check,
  CheckSquare,
  Square,
  Wand2,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface DevizFormProps {
  deviz: Deviz;
  clients: ClientProfile[];
  onChange: (updated: Deviz) => void;
  onOpenCatalog: () => void;
  onOpenClients: () => void;
  onSaveCurrentClient: (client: ClientProfile) => void;
}

const COMMON_UNITS = ['ore', 'buc', 'ml', 'm', 'set', 'lucrare', 'luna', 'puncte', 'circuite', 'bax'];

export const DevizForm: React.FC<DevizFormProps> = ({
  deviz,
  clients,
  onChange,
  onOpenCatalog,
  onOpenClients,
  onSaveCurrentClient,
}) => {
  const [clientSavedNotice, setClientSavedNotice] = useState(false);

  const showDetails = deviz.showDetails ?? true;
  const selectedPositions = deviz.selectedPositions || [1];

  // Update a top-level field
  const handleFieldChange = (field: keyof Deviz, value: any) => {
    onChange({ ...deviz, [field]: value, updatedAt: new Date().toISOString() });
  };

  // Update client fields
  const handleClientChange = (field: string, value: string) => {
    onChange({
      ...deviz,
      client: { ...deviz.client, [field]: value },
      updatedAt: new Date().toISOString(),
    });
  };

  // Pick a client from list
  const handleSelectClient = (client: ClientProfile) => {
    onChange({
      ...deviz,
      client: { ...client },
      updatedAt: new Date().toISOString(),
    });
  };

  // Save current client to agenda
  const handleSaveClientToAgenda = () => {
    if (!deviz.client.name.trim()) {
      alert('Vă rugăm introduceți cel puțin numele clientului.');
      return;
    }

    onSaveCurrentClient({
      id: deviz.client.id || `client-${Date.now()}`,
      name: deviz.client.name,
      cif: deviz.client.cif || '',
      regCom: deviz.client.regCom || '',
      address: deviz.client.address || '',
      phone: deviz.client.phone || '',
      email: deviz.client.email || '',
      notes: deviz.client.notes || '',
    });

    setClientSavedNotice(true);
    setTimeout(() => setClientSavedNotice(false), 2000);
  };

  // Check if current client exists in agenda
  const isCurrentClientInAgenda = clients.some(
    (c) =>
      c.name.trim().toLowerCase() === deviz.client.name.trim().toLowerCase() &&
      deviz.client.name.trim().length > 0
  );

  // Toggle position in details section
  const handleTogglePosition = (posNumber: number) => {
    const isSelected = selectedPositions.includes(posNumber);
    let newPositions: number[];

    if (isSelected) {
      newPositions = selectedPositions.filter((p) => p !== posNumber);
    } else {
      newPositions = [...selectedPositions, posNumber].sort((a, b) => a - b);
    }

    // Auto-update Title if it follows standard pattern or is empty
    let newTitle = deviz.detailsTitle;
    if (newPositions.length > 0) {
      newTitle = `DETALII LUCRARI INCLUSE – ${newPositions.map((p) => `POZ. ${p}`).join(' / ')}`;
    } else {
      newTitle = 'DETALII LUCRARI INCLUSE';
    }

    onChange({
      ...deviz,
      selectedPositions: newPositions,
      detailsTitle: newTitle,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleGenerateAutoTitle = () => {
    if (selectedPositions.length > 0) {
      const generated = `DETALII LUCRARI INCLUSE – ${selectedPositions.map((p) => `POZ. ${p}`).join(' / ')}`;
      handleFieldChange('detailsTitle', generated);
    } else {
      handleFieldChange('detailsTitle', 'DETALII LUCRARI INCLUSE');
    }
  };

  // Item modifications
  const handleItemChange = (index: number, field: keyof DevizItem, value: any) => {
    const newItems = [...deviz.items];
    const currentItem = { ...newItems[index], [field]: value };

    if (field === 'quantity' || field === 'unitPrice') {
      const qty = field === 'quantity' ? Number(value) || 0 : Number(currentItem.quantity) || 0;
      const price = field === 'unitPrice' ? Number(value) || 0 : Number(currentItem.unitPrice) || 0;
      currentItem.total = Number((qty * price).toFixed(2));
    }

    newItems[index] = currentItem;
    onChange({ ...deviz, items: newItems, updatedAt: new Date().toISOString() });
  };

  const handleAddItem = () => {
    const newItem: DevizItem = {
      id: Date.now().toString(),
      description: '',
      subtext: '',
      um: 'buc',
      quantity: 1,
      unitPrice: 0,
      total: 0,
    };
    onChange({
      ...deviz,
      items: [...deviz.items, newItem],
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRemoveItem = (index: number) => {
    const newItems = deviz.items.filter((_, idx) => idx !== index);
    onChange({ ...deviz, items: newItems, updatedAt: new Date().toISOString() });
  };

  const handleMoveItem = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === deviz.items.length - 1)
    ) {
      return;
    }
    const newItems = [...deviz.items];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;
    onChange({ ...deviz, items: newItems, updatedAt: new Date().toISOString() });
  };

  const totalDeviz = deviz.items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);

  const appendDetailSnippet = (snippet: string) => {
    const current = deviz.details ? `${deviz.details}\n` : '';
    handleFieldChange('details', `${current}${snippet}`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. ANTET & INFORMAȚII DEVIZ */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Informații Deviz</h3>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Status:</span>
            <select
              value={deviz.status}
              onChange={(e) => handleFieldChange('status', e.target.value as DevizStatus)}
              className="text-xs font-semibold px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-hidden cursor-pointer"
            >
              <option value="ciorna">Ciornă</option>
              <option value="trimis">Trimis Client</option>
              <option value="acceptat">Acceptat</option>
              <option value="refuzat">Refuzat</option>
              <option value="finalizat">Finalizat</option>
              <option value="incasat">Încasat</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Număr Deviz *
            </label>
            <input
              type="text"
              required
              value={deviz.number}
              onChange={(e) => handleFieldChange('number', e.target.value)}
              placeholder="ex: NR002"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Data Emiterii
            </label>
            <input
              type="date"
              value={deviz.date}
              onChange={(e) => handleFieldChange('date', e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Valabilitate (zile)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={365}
                value={deviz.validityDays}
                onChange={(e) => handleFieldChange('validityDays', Number(e.target.value) || 15)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-xs text-slate-500 whitespace-nowrap">zile</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. DATE BENEFICIAR / CLIENT */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Date Client / Beneficiar</h3>
              <p className="text-xs text-slate-500">Alege din agendă sau completează manual</p>
            </div>
          </div>

          {/* QUICK CLIENT ACTIONS */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenClients}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer border border-blue-200"
            >
              <Users className="w-3.5 h-3.5" />
              Agendă Clienți ({clients.length})
            </button>

            {deviz.client.name.trim() && (
              <button
                type="button"
                onClick={handleSaveClientToAgenda}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  clientSavedNotice
                    ? 'bg-emerald-600 text-white'
                    : isCurrentClientInAgenda
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    : 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
                }`}
              >
                {clientSavedNotice ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Salvat în agendă!
                  </>
                ) : isCurrentClientInAgenda ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> În Agendă (Actualizează)
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5" /> Salvează în Agendă
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* QUICK CLIENT SELECT CHIPS */}
        {clients.length > 0 && (
          <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
              <span>Selectare rapidă client salvat:</span>
              <button
                type="button"
                onClick={onOpenClients}
                className="text-blue-600 hover:underline cursor-pointer"
              >
                Vezi toți ({clients.length})
              </button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {clients.slice(0, 5).map((c) => {
                const isSelected =
                  deviz.client.name.trim().toLowerCase() === c.name.trim().toLowerCase();
                return (
                  <button
                    key={c.id || c.name}
                    type="button"
                    onClick={() => handleSelectClient(c)}
                    className={`px-2.5 py-1 text-xs rounded-md font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nume Client / Companie / Persoană Fizică *
            </label>
            <input
              type="text"
              value={deviz.client.name}
              onChange={(e) => handleClientChange('name', e.target.value)}
              placeholder="ex: LOGICENT TLO S.R.L. sau Popescu Ion"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              CIF / CUI / CNP (Opțional)
            </label>
            <input
              type="text"
              value={deviz.client.cif}
              onChange={(e) => handleClientChange('cif', e.target.value)}
              placeholder="ex: RO36892857"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nr. Reg. Comerțului (Dacă e firmă)
            </label>
            <input
              type="text"
              value={deviz.client.regCom || ''}
              onChange={(e) => handleClientChange('regCom', e.target.value)}
              placeholder="ex: J2017000004378"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Adresă Sediu / Locație Lucrare / Apartament
            </label>
            <textarea
              rows={2}
              value={deviz.client.address}
              onChange={(e) => handleClientChange('address', e.target.value)}
              placeholder="ex: Str. Stefan Cel Mare, Nr.11 B, Et.1, Vaslui, Judet: Vaslui"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Telefon Client (pentru trimis WhatsApp)
            </label>
            <input
              type="text"
              value={deviz.client.phone || ''}
              onChange={(e) => handleClientChange('phone', e.target.value)}
              placeholder="ex: 0750 123 456"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Client (Opțional)
            </label>
            <input
              type="email"
              value={deviz.client.email || ''}
              onChange={(e) => handleClientChange('email', e.target.value)}
              placeholder="ex: contact@client.ro"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>
      </div>

      {/* 3. ARTICOLE & SERVICII MANOPERĂ */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Servicii, Manoperă & Materiale</h3>
              <p className="text-xs text-slate-500">
                Adăugați lucrările efectuate, tarifele și cantitățile
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCatalog}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              Catalog Servicii
            </button>
            <button
              type="button"
              onClick={handleAddItem}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Rând Nou
            </button>
          </div>
        </div>

        {/* LIST OF ITEMS */}
        <div className="space-y-3">
          {deviz.items.map((item, index) => (
            <div
              key={item.id || index}
              className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 hover:border-slate-300 transition-colors"
            >
              {/* TOP ROW: POSITION BADGE, DESCRIPTION, SUBTEXT & ACTIONS */}
              <div className="flex items-start gap-2.5">
                <div className="flex items-center gap-1 pt-1.5 shrink-0">
                  <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </span>
                </div>

                <div className="flex-1 space-y-1.5">
                  <input
                    type="text"
                    placeholder="Denumire produs / serviciu (ex: Ap. 16 – Montaj prize si intrerupatoare)"
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-semibold text-slate-900"
                  />
                  <input
                    type="text"
                    placeholder="Linie calcul / detalii secundare opționale (ex: 7 ore × 62,50 lei/ora)"
                    value={item.subtext || ''}
                    onChange={(e) => handleItemChange(index, 'subtext', e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white/80 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-amber-500 text-slate-600 placeholder:text-slate-400 font-mono"
                  />
                </div>

                {/* MOVE & DELETE BUTTONS */}
                <div className="flex items-center gap-1 pt-1 shrink-0">
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveItem(index, 'up')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                      title="Mută mai sus"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === deviz.items.length - 1}
                      onClick={() => handleMoveItem(index, 'down')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                      title="Mută mai jos"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                    title="Șterge rând"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* BOTTOM ROW: U.M. (SPACIOUS & CLEAR), CANTITATE, PREȚ UNITAR & VALOARE */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200/60 bg-white/60 p-2.5 rounded-lg items-end">
                {/* U.M. FIELD (ADAPTED & FULLY VISIBLE) */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Unitate Măsură (U.M.)
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      list={`um-list-${index}`}
                      value={item.um}
                      onChange={(e) => handleItemChange(index, 'um', e.target.value)}
                      placeholder="ex: buc, ore, ml"
                      className="w-full px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-semibold text-slate-800"
                    />
                    <datalist id={`um-list-${index}`}>
                      {COMMON_UNITS.map((u) => (
                        <option key={u} value={u} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {/* CANTITATE */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Cantitate
                  </label>
                  <input
                    type="number"
                    step="any"
                    min={0}
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    placeholder="1"
                    className="w-full px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-hidden focus:ring-2 focus:ring-amber-500 text-center font-bold text-slate-900"
                  />
                </div>

                {/* PREȚ UNITAR */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Preț Unitar (Lei)
                  </label>
                  <input
                    type="number"
                    step="any"
                    min={0}
                    value={item.unitPrice}
                    onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                    placeholder="0.00"
                    className="w-full px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-md focus:outline-hidden focus:ring-2 focus:ring-amber-500 text-right font-bold text-slate-900"
                  />
                </div>

                {/* VALOARE TOTALĂ RÂND */}
                <div className="text-right pb-1">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    Valoare Linie
                  </div>
                  <div className="text-sm sm:text-base font-black text-amber-600">
                    {formatCurrency(item.total)}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {deviz.items.length === 0 && (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl space-y-2">
              <p className="text-xs text-slate-500">Nu aveți articole în deviz.</p>
              <button
                type="button"
                onClick={onOpenCatalog}
                className="px-3 py-1.5 bg-amber-500 text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Deschide Catalogul de Servicii
              </button>
            </div>
          )}
        </div>

        {/* TOTAL BANNER BOTTOM OF ITEMS */}
        <div className="pt-2 flex justify-between items-center bg-slate-900 text-white p-3.5 rounded-lg shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Total General Deviz:
          </span>
          <span className="text-xl font-black text-amber-400">
            {formatCurrency(totalDeviz)}
          </span>
        </div>
      </div>

      {/* 4. DETALII LUCRĂRI INCLUSE (OPȚIONAL CU BIFĂ & SELECTARE POZIȚII) */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <Info className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Detalii Lucrări Incluse</h3>
              <p className="text-xs text-slate-500">
                Opțional: specifică detalii pentru pozițiile din tabel
              </p>
            </div>
          </div>

          {/* CHECKBOX / TOGGLE OPTIONAL */}
          <label className="flex items-center gap-2 cursor-pointer bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors">
            <input
              type="checkbox"
              checked={showDetails}
              onChange={(e) => handleFieldChange('showDetails', e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
            />
            <span className="text-xs font-bold text-slate-800">
              {showDetails ? 'Secțiune Activă' : 'Dezactivată'}
            </span>
          </label>
        </div>

        {showDetails && (
          <div className="space-y-4 pt-1 animate-in fade-in duration-150">
            {/* SELECTARE POZIȚII PENTRU CARE SE ADAUGĂ DETALII */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Selectează Poziția / Pozițiile din tabel pentru care adaugi detalii:
              </label>

              {deviz.items.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Adăugați mai întâi articole în tabelul de mai sus pentru a putea selecta poziții.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  {deviz.items.map((item, idx) => {
                    const posNum = idx + 1;
                    const isChecked = selectedPositions.includes(posNum);
                    return (
                      <button
                        key={item.id || idx}
                        type="button"
                        onClick={() => handleTogglePosition(posNum)}
                        className={`flex items-center gap-2 p-2 rounded-md text-left text-xs transition-all cursor-pointer border ${
                          isChecked
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-bold shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 font-medium'
                        }`}
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className="line-clamp-1">
                          <strong className="text-slate-900">Poz. {posNum}:</strong>{' '}
                          {item.description || `Articolul ${posNum}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* TITLU SECȚIUNE CU BUTON GENERARE AUTOMATĂ */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Titlu Secțiune Detalii
                </label>
                <button
                  type="button"
                  onClick={handleGenerateAutoTitle}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Wand2 className="w-3 h-3" /> Generează titlu din pozițiile alese
                </button>
              </div>
              <input
                type="text"
                value={deviz.detailsTitle}
                onChange={(e) => handleFieldChange('detailsTitle', e.target.value)}
                placeholder="ex: DETALII LUCRARI INCLUSE – POZ. 1 / POZ. 2"
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-bold uppercase"
              />
            </div>

            {/* TEXTAREA DESCRIERE DETALIATĂ */}
            <div>
              <div className="flex flex-wrap justify-between items-center gap-1 mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Descriere Detaliată (specificații, apartamente, camere, mențiuni)
                </label>
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-slate-400">Inserare rapidă:</span>
                  {selectedPositions.map((pos) => {
                    const item = deviz.items[pos - 1];
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => appendDetailSnippet(`Poz. ${pos} (${item?.description || ''}): `)}
                        className="px-1.5 py-0.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-semibold rounded cursor-pointer"
                      >
                        + Poz. {pos}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => appendDetailSnippet('Ap. : ')}
                    className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded cursor-pointer"
                  >
                    + Ap.
                  </button>
                  <button
                    type="button"
                    onClick={() => appendDetailSnippet('Camera : ')}
                    className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded cursor-pointer"
                  >
                    + Cameră
                  </button>
                </div>
              </div>
              <textarea
                rows={4}
                value={deviz.details}
                onChange={(e) => handleFieldChange('details', e.target.value)}
                placeholder={`Poz. 1: tras alimentare electrocasnice bucatarie; legat evacuare hota; montat cutie router.\nPoz. 2: montat 7 prize si intrerupatoare.`}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 leading-relaxed font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. MENȚIUNI LEGALE & CLAUZE */}
      <div className="bg-white rounded-xl p-5 shadow-xs border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Mențiuni Legale & Clauze Manoperă</h3>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Text Notă / Disclaimer
          </label>
          <textarea
            rows={2}
            value={deviz.disclaimer}
            onChange={(e) => handleFieldChange('disclaimer', e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 text-slate-600 leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};

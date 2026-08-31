import React, { useState, useEffect } from 'react';
import type { Deviz, CompanyProfile, DevizItem, ClientProfile } from './types/deviz';
import { DEFAULT_FURNIZOR, INITIAL_DEMO_DEVIZ, INITIAL_SAVED_CLIENTS } from './constants/catalog';
import { DevizPreview } from './components/DevizPreview';
import { DevizForm } from './components/DevizForm';
import { CatalogModal } from './components/CatalogModal';
import { SettingsModal } from './components/SettingsModal';
import { HistoryModal } from './components/HistoryModal';
import { ClientsModal } from './components/ClientsModal';
import { generateDevizNumber, getTodayDateString } from './utils/formatters';
import { openWhatsApp } from './utils/whatsapp';
import {
  Zap,
  Printer,
  FileText,
  Clock,
  Settings,
  Plus,
  Send,
  Eye,
  Edit3,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Check,
  Users,
} from 'lucide-react';

const STORAGE_KEYS = {
  DEVIZE_LIST: 'electrician_devize_list',
  CURRENT_DEVIZ_ID: 'electrician_current_deviz_id',
  FURNIZOR_PROFILE: 'electrician_furnizor_profile',
  CLIENTS_LIST: 'electrician_clients_list',
};

export const App: React.FC = () => {
  // 1. STATE: Furnizor Profile
  const [furnizor, setFurnizor] = useState<CompanyProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FURNIZOR_PROFILE);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_FURNIZOR;
      }
    }
    return DEFAULT_FURNIZOR;
  });

  // 2. STATE: Saved Clients List
  const [clients, setClients] = useState<ClientProfile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CLIENTS_LIST);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch {
        return INITIAL_SAVED_CLIENTS;
      }
    }
    return INITIAL_SAVED_CLIENTS;
  });

  // 3. STATE: All Devize List
  const [devize, setDevize] = useState<Deviz[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DEVIZE_LIST);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Error loading devize', e);
      }
    }
    return [INITIAL_DEMO_DEVIZ];
  });

  // 4. STATE: Currently active deviz
  const [currentDeviz, setCurrentDeviz] = useState<Deviz>(() => {
    const savedId = localStorage.getItem(STORAGE_KEYS.CURRENT_DEVIZ_ID);
    if (savedId) {
      const found = devize.find((d) => d.id === savedId);
      if (found) return found;
    }
    return devize[0] || INITIAL_DEMO_DEVIZ;
  });

  // 5. Modals & UI States
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isClientsOpen, setIsClientsOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<'edit' | 'preview'>('edit');
  const [previewZoom, setPreviewZoom] = useState(1);
  const [savedBadge, setSavedBadge] = useState(false);

  // Sync Furnizor changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FURNIZOR_PROFILE, JSON.stringify(furnizor));
  }, [furnizor]);

  // Sync Clients changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CLIENTS_LIST, JSON.stringify(clients));
  }, [clients]);

  // Persist devize list
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DEVIZE_LIST, JSON.stringify(devize));
  }, [devize]);

  // Persist current deviz selection and update inside devize list
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_DEVIZ_ID, currentDeviz.id);

    setDevize((prev) => {
      const idx = prev.findIndex((d) => d.id === currentDeviz.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = currentDeviz;
        return copy;
      }
      return [currentDeviz, ...prev];
    });

    setSavedBadge(true);
    const t = setTimeout(() => setSavedBadge(false), 1200);
    return () => clearTimeout(t);
  }, [currentDeviz]);

  // Actions
  const handleCreateNewDeviz = () => {
    const newNumber = generateDevizNumber(devize.length);
    const newDeviz: Deviz = {
      id: `deviz-${Date.now()}`,
      number: newNumber,
      date: getTodayDateString(),
      validityDays: 15,
      furnizor: { ...furnizor },
      client: {
        name: '',
        cif: '',
        regCom: '',
        address: '',
        phone: '',
      },
      items: [],
      detailsTitle: 'DETALII LUCRARI INCLUSE',
      details: '',
      disclaimer:
        'Acest deviz reprezinta valoarea manoperei pentru lucrarile mentionate si nu constituie factura fiscala. Materialele nu sunt incluse, daca nu sunt mentionate expres.',
      status: 'ciorna',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setCurrentDeviz(newDeviz);
    setDevize((prev) => [newDeviz, ...prev]);
    setActiveMobileTab('edit');
  };

  const handleDuplicateDeviz = (devizToCopy: Deviz) => {
    const newNumber = generateDevizNumber(devize.length);
    const duplicated: Deviz = {
      ...devizToCopy,
      id: `deviz-${Date.now()}`,
      number: newNumber,
      date: getTodayDateString(),
      status: 'ciorna',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCurrentDeviz(duplicated);
    setDevize((prev) => [duplicated, ...prev]);
    setIsHistoryOpen(false);
  };

  const handleDeleteDeviz = (idToDelete: string) => {
    const updated = devize.filter((d) => d.id !== idToDelete);
    setDevize(updated);
    if (currentDeviz.id === idToDelete) {
      if (updated.length > 0) {
        setCurrentDeviz(updated[0]);
      } else {
        handleCreateNewDeviz();
      }
    }
  };

  const handleAddCatalogItem = (item: Omit<DevizItem, 'id'>) => {
    const newItem: DevizItem = {
      ...item,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    setCurrentDeviz((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSaveFurnizorProfile = (newProfile: CompanyProfile) => {
    setFurnizor(newProfile);
    setCurrentDeviz((prev) => ({
      ...prev,
      furnizor: newProfile,
      updatedAt: new Date().toISOString(),
    }));
  };

  // Client Management Actions
  const handleSelectClient = (client: ClientProfile) => {
    setCurrentDeviz((prev) => ({
      ...prev,
      client: { ...client },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSaveClient = (clientToSave: ClientProfile) => {
    setClients((prev) => {
      const idx = prev.findIndex(
        (c) =>
          c.id === clientToSave.id ||
          (c.name.trim().toLowerCase() === clientToSave.name.trim().toLowerCase() && c.name.trim().length > 0)
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...clientToSave };
        return copy;
      }
      return [clientToSave, ...prev];
    });

    // Also update in current deviz if same client
    if (
      currentDeviz.client.name.trim().toLowerCase() === clientToSave.name.trim().toLowerCase() ||
      currentDeviz.client.id === clientToSave.id
    ) {
      setCurrentDeviz((prev) => ({
        ...prev,
        client: { ...clientToSave },
        updatedAt: new Date().toISOString(),
      }));
    }
  };

  const handleDeleteClient = (idOrName: string) => {
    setClients((prev) => prev.filter((c) => c.id !== idOrName && c.name !== idOrName));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* 1. TOP NAVBAR (Hidden during print) */}
      <header className="no-print sticky top-0 z-40 bg-slate-900 text-white shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          {/* LOGO & TITLE */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center shadow-md">
              <Zap className="w-6 h-6 text-slate-950 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg text-white tracking-tight leading-none">
                  Deviz Electrician
                </h1>
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-500 text-slate-950 rounded font-mono">
                  PRO
                </span>
              </div>
              <p className="text-xs text-slate-400">Generare & Tipărire Formular A4</p>
            </div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCatalogOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg shadow-xs transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Catalog Servicii
            </button>

            <button
              onClick={() => setIsClientsOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-blue-300 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Clienți</span>
              <span className="px-1.5 py-0.2 bg-blue-500/20 text-blue-300 rounded-full text-[10px] font-bold">
                {clients.length}
              </span>
            </button>

            <button
              onClick={handleCreateNewDeviz}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Deviz Nou</span>
            </button>

            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors cursor-pointer relative"
            >
              <Clock className="w-4 h-4 text-slate-300" />
              <span className="hidden sm:inline">Istoric</span>
              <span className="px-1.5 py-0.2 bg-amber-500 text-slate-950 rounded-full text-[10px] font-extrabold">
                {devize.length}
              </span>
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              title="Setări date firmă/PFA"
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>

            <div className="h-6 w-px bg-slate-800 mx-1 hidden sm:block"></div>

            <button
              onClick={() => openWhatsApp(currentDeviz)}
              title="Trimite rezumat pe WhatsApp"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>

            <button
              onClick={handlePrint}
              title="Tipărește sau Salvează ca PDF"
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Tipărește / PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. MOBILE VIEW TOGGLE TABS (Hidden on Desktop & Print) */}
      <div className="no-print lg:hidden sticky top-[61px] z-30 bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between shadow-xs">
        <div className="flex bg-slate-100 p-1 rounded-lg w-full max-w-sm mx-auto">
          <button
            onClick={() => setActiveMobileTab('edit')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md flex items-center justify-center gap-1.5 transition-all ${
              activeMobileTab === 'edit'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" /> Editare Formular
          </button>
          <button
            onClick={() => setActiveMobileTab('preview')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-md flex items-center justify-center gap-1.5 transition-all ${
              activeMobileTab === 'preview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Previzualizare A4
          </button>
        </div>
      </div>

      {/* 3. MAIN SPLIT CONTENT */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: EDIT FORM */}
          <div
            className={`lg:col-span-6 xl:col-span-6 no-print ${
              activeMobileTab === 'edit' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Editare Deviz: <span className="text-amber-600">{currentDeviz.number}</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Modificările se reflectă instantaneu în documentul A4
                </p>
              </div>

              {savedBadge && (
                <div className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md flex items-center gap-1 animate-pulse">
                  <Check className="w-3.5 h-3.5" /> Salvat
                </div>
              )}
            </div>

            <DevizForm
              deviz={currentDeviz}
              clients={clients}
              onChange={setCurrentDeviz}
              onOpenCatalog={() => setIsCatalogOpen(true)}
              onOpenClients={() => setIsClientsOpen(true)}
              onSaveCurrentClient={handleSaveClient}
            />
          </div>

          {/* RIGHT COLUMN: LIVE A4 PREVIEW */}
          <div
            className={`lg:col-span-6 xl:col-span-6 ${
              activeMobileTab === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="no-print flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1 bg-amber-100 text-amber-700 rounded">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">Machetă A4 Live</h3>
              </div>

              {/* ZOOM CONTROLS */}
              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1 shadow-xs">
                <button
                  onClick={() => setPreviewZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(1))))}
                  className="p-1 text-slate-500 hover:text-slate-800 rounded cursor-pointer"
                  title="Micșorează"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono font-bold text-slate-600 px-1">
                  {Math.round(previewZoom * 100)}%
                </span>
                <button
                  onClick={() => setPreviewZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(1))))}
                  className="p-1 text-slate-500 hover:text-slate-800 rounded cursor-pointer"
                  title="Mărește"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPreviewZoom(1)}
                  className="text-[10px] px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold ml-1 cursor-pointer"
                >
                  Reset 100%
                </button>
              </div>
            </div>

            {/* PREVIEW WRAPPER */}
            <div className="overflow-x-auto pb-8 flex justify-center">
              <div
                style={{
                  transform: `scale(${previewZoom})`,
                  transformOrigin: 'top center',
                  transition: 'transform 0.15s ease-out',
                }}
                className="w-full flex justify-center"
              >
                <DevizPreview deviz={currentDeviz} />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 4. MODALS */}
      <CatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        onAddItem={handleAddCatalogItem}
      />

      <ClientsModal
        isOpen={isClientsOpen}
        onClose={() => setIsClientsOpen(false)}
        clients={clients}
        onSelectClient={handleSelectClient}
        onSaveClient={handleSaveClient}
        onDeleteClient={handleDeleteClient}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        furnizor={furnizor}
        onSave={handleSaveFurnizorProfile}
      />

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        devize={devize}
        currentDevizId={currentDeviz.id}
        onSelectDeviz={setCurrentDeviz}
        onDuplicateDeviz={handleDuplicateDeviz}
        onDeleteDeviz={handleDeleteDeviz}
        onImportDevize={(imported) => {
          setDevize(imported);
          if (imported.length > 0) setCurrentDeviz(imported[0]);
        }}
      />
    </div>
  );
};

export default App;

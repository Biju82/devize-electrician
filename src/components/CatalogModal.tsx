import React, { useState } from 'react';
import { ELECTRICIAN_CATALOG } from '../constants/catalog';
import type { CatalogItem, DevizItem } from '../types/deviz';
import { Search, Plus, Check, X, Sparkles, Tag } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface CatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItem: (item: Omit<DevizItem, 'id'>) => void;
}

export const CatalogModal: React.FC<CatalogModalProps> = ({ isOpen, onClose, onAddItem }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const categories = [
    { id: 'all', label: 'Toate' },
    { id: 'priza_intrerupator', label: 'Prize & Întrerupătoare' },
    { id: 'iluminat', label: 'Corpuri Iluminat' },
    { id: 'tablouri', label: 'Tablouri & Siguranțe' },
    { id: 'trasee_cabluri', label: 'Trasee & Cabluri' },
    { id: 'manopera', label: 'Manoperă & Diagnoză' },
    { id: 'altele', label: 'Diverse' },
  ];

  const filteredItems = ELECTRICIAN_CATALOG.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.defaultSubtext && item.defaultSubtext.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleAdd = (catalogItem: CatalogItem) => {
    onAddItem({
      description: catalogItem.name,
      subtext: catalogItem.defaultSubtext || '',
      um: catalogItem.defaultUm,
      quantity: 1,
      unitPrice: catalogItem.defaultPrice,
      total: catalogItem.defaultPrice * 1,
    });

    setAddedItems((prev) => ({ ...prev, [catalogItem.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [catalogItem.id]: false }));
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* MODAL HEADER */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Catalog Servicii Electrician</h2>
              <p className="text-xs text-slate-500">Alege lucrări și servicii uzuale pentru a le adăuga rapid în deviz</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SEARCH & FILTERS */}
        <div className="p-4 border-b border-slate-100 space-y-3 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Caută serviciu (ex: montaj priză, tablou, manoperă, corp iluminat)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Tag className="w-3 h-3" />
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* ITEMS LIST */}
        <div className="overflow-y-auto p-4 space-y-2 flex-1">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              Nu am găsit niciun serviciu conform căutării.
            </div>
          ) : (
            filteredItems.map((item) => {
              const isJustAdded = addedItems[item.id];
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-amber-400 hover:bg-amber-50/20 transition-all group"
                >
                  <div className="space-y-0.5 max-w-[70%]">
                    <div className="font-semibold text-sm text-slate-800 flex items-center gap-2">
                      {item.name}
                      <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-normal">
                        {item.categoryLabel}
                      </span>
                    </div>
                    {item.defaultSubtext && (
                      <div className="text-xs text-slate-500">{item.defaultSubtext}</div>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold text-sm text-slate-900">
                        {formatCurrency(item.defaultPrice)}
                      </div>
                      <div className="text-[11px] text-slate-400">/ {item.defaultUm}</div>
                    </div>

                    <button
                      onClick={() => handleAdd(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isJustAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs active:scale-95'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Adăugat
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Adaugă
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* FOOTER */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
          <span>{filteredItems.length} servicii disponibile</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 text-white hover:bg-slate-900 rounded-lg font-medium transition-colors cursor-pointer"
          >
            Gata / Închide
          </button>
        </div>
      </div>
    </div>
  );
};

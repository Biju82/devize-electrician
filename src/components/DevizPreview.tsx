import React from 'react';
import type { Deviz } from '../types/deviz';
import { ElectricianLogo } from './ElectricianLogo';
import { formatCurrency, formatDateRomanian } from '../utils/formatters';

interface DevizPreviewProps {
  deviz: Deviz;
  id?: string;
}

export const DevizPreview: React.FC<DevizPreviewProps> = ({ deviz, id = 'deviz-printable-area' }) => {
  const totalDeviz = deviz.items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);

  return (
    <div
      id={id}
      className="print-container bg-white text-slate-900 w-full max-w-[210mm] mx-auto p-8 sm:p-12 shadow-lg rounded-sm text-[11px] leading-relaxed flex flex-col justify-between"
      style={{ minHeight: '297mm' }}
    >
      <div>
        {/* HEADER */}
        <div className="flex justify-between items-start pb-4">
          <div>
            <ElectricianLogo
              brandTitle={deviz.furnizor.brandTitle}
              website={deviz.furnizor.website}
              logoUrl={deviz.furnizor.logoUrl}
            />
          </div>

          <div className="text-right">
            <h1 className="text-3xl font-black tracking-wider text-slate-800 uppercase font-sans">
              DEVIZ
            </h1>
            <div className="text-sm font-bold text-slate-700 mt-0.5">
              {deviz.number}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Data emiterii: <span className="font-semibold text-slate-700">{formatDateRomanian(deviz.date)}</span>
            </div>
            <div className="text-[11px] text-slate-500">
              Valabil <span className="font-semibold text-slate-700">{deviz.validityDays} zile</span> de la data emiterii
            </div>
          </div>
        </div>

        {/* ORANGE BANNER: TOTAL DEVIZ */}
        <div className="bg-[#f06e1d] text-white px-5 py-3 rounded-md flex justify-between items-center my-4 shadow-xs">
          <span className="font-extrabold text-sm sm:text-base tracking-wider uppercase">
            TOTAL DEVIZ
          </span>
          <span className="font-black text-xl sm:text-2xl tracking-tight">
            {formatCurrency(totalDeviz)}
          </span>
        </div>

        {/* PARTIES INFO: FURNIZOR & CLIENT */}
        <div className="grid grid-cols-2 gap-8 my-6">
          {/* FURNIZOR */}
          <div className="space-y-1">
            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              FURNIZOR
            </div>
            <div className="font-bold text-[12px] text-slate-900 leading-snug">
              {deviz.furnizor.name}
            </div>
            <div className="text-[11px] text-slate-700 pt-0.5">
              <span className="text-slate-500">CIF:</span> {deviz.furnizor.cif}
            </div>
            {deviz.furnizor.regCom && (
              <div className="text-[11px] text-slate-700">
                <span className="text-slate-500">Reg. com.:</span> {deviz.furnizor.regCom}
              </div>
            )}
            <div className="text-[11px] text-slate-700 whitespace-pre-line">
              <span className="text-slate-500">Adresa:</span> {deviz.furnizor.address}
            </div>
            {deviz.furnizor.iban && (
              <div className="text-[11px] text-slate-700">
                <span className="text-slate-500">IBAN:</span> {deviz.furnizor.iban}
              </div>
            )}
            {deviz.furnizor.bank && (
              <div className="text-[11px] text-slate-700">
                <span className="text-slate-500">Banca:</span> {deviz.furnizor.bank}
              </div>
            )}
          </div>

          {/* CLIENT */}
          <div className="space-y-1">
            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              CLIENT
            </div>
            <div className="font-bold text-[12px] text-slate-900 leading-snug">
              {deviz.client.name || '—'}
            </div>
            <div className="text-[11px] text-slate-700 pt-0.5">
              <span className="text-slate-500">CIF:</span> {deviz.client.cif || '—'}
            </div>
            {deviz.client.regCom && (
              <div className="text-[11px] text-slate-700">
                <span className="text-slate-500">Reg. com.:</span> {deviz.client.regCom}
              </div>
            )}
            <div className="text-[11px] text-slate-700 whitespace-pre-line">
              <span className="text-slate-500">Adresa:</span> {deviz.client.address || '—'}
            </div>
            {deviz.client.phone && (
              <div className="text-[11px] text-slate-700">
                <span className="text-slate-500">Telefon:</span> {deviz.client.phone}
              </div>
            )}
          </div>
        </div>

        {/* ITEMS TABLE */}
        <div className="my-6">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-900 text-[10px] font-extrabold tracking-wider text-slate-800 uppercase">
                <th className="py-2 px-1 w-12 text-center">NR. CRT</th>
                <th className="py-2 px-2">DENUMIREA PRODUSULUI / SERVICIULUI</th>
                <th className="py-2 px-2 w-14 text-center">U.M.</th>
                <th className="py-2 px-2 w-14 text-center">CANT.</th>
                <th className="py-2 px-2 w-28 text-right">PRET UNITAR -LEI-</th>
                <th className="py-2 px-2 w-28 text-right">VALOAREA -LEI-</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[11px]">
              {deviz.items.map((item, idx) => (
                <tr key={item.id || idx} className="align-top hover:bg-slate-50/50">
                  <td className="py-2.5 px-1 text-center font-medium text-slate-600">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-2">
                    <div className="font-semibold text-slate-900">{item.description}</div>
                    {item.subtext && (
                      <div className="text-[10px] text-slate-500 mt-0.5 font-normal">
                        {item.subtext}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-2 text-center text-slate-700">{item.um}</td>
                  <td className="py-2.5 px-2 text-center font-medium text-slate-800">{item.quantity}</td>
                  <td className="py-2.5 px-2 text-right font-medium text-slate-800">
                    {formatCurrency(Number(item.unitPrice), false)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-bold text-slate-900">
                    {formatCurrency(Number(item.total), false)}
                  </td>
                </tr>
              ))}
              {deviz.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                    Nu este adăugat niciun serviciu sau produs în deviz.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* TABLE TOTAL ROW */}
          <div className="border-t-2 border-slate-900 mt-3 pt-3 flex justify-end items-center gap-6">
            <span className="text-xs font-black uppercase tracking-wider text-slate-900">
              TOTAL DEVIZ
            </span>
            <span className="text-base font-black text-slate-900 min-w-[120px] text-right">
              {formatCurrency(totalDeviz)}
            </span>
          </div>
        </div>

        {/* DETALII LUCRARI INCLUSE (OPTIONAL CU BIFA) */}
        {deviz.showDetails && deviz.details && (
          <div className="my-6 border border-slate-200 rounded p-4 bg-slate-50/40">
            <div className="font-bold text-[10px] text-slate-700 uppercase tracking-wider mb-2">
              {deviz.detailsTitle || 'DETALII LUCRARI INCLUSE'}
            </div>
            <div className="text-[11px] text-slate-700 whitespace-pre-line leading-relaxed">
              {deviz.details}
            </div>
          </div>
        )}

        {/* LEGAL DISCLAIMER */}
        {deviz.disclaimer && (
          <div className="my-4 p-3 bg-amber-50/70 border border-amber-200/80 rounded text-[10.5px] text-slate-700 leading-snug">
            {deviz.disclaimer}
          </div>
        )}
      </div>

      {/* SIGNATURES & FOOTER */}
      <div className="pt-8">
        <div className="flex justify-between items-end mb-8 text-[11px]">
          <div>
            <span className="text-slate-500">Intocmit de:</span>{' '}
            <span className="font-bold text-slate-800">{deviz.furnizor.representative}</span>
          </div>
          <div className="text-right">
            <div className="text-slate-600 mb-6">Semnatura client (acceptare deviz):</div>
            <div className="w-52 border-b border-slate-400"></div>
          </div>
        </div>

        {/* FOOTER BAR */}
        <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-[9.5px] text-slate-400 uppercase tracking-wider">
          <span>{deviz.furnizor.name}</span>
          <span>Deviz generat {deviz.furnizor.website || 'electrician'}</span>
        </div>
      </div>
    </div>
  );
};

# ⚡ Generator Devize Electrician

Aplicație web modernă și rapidă pentru crearea, gestionarea și tipărirea devizelor estimative pentru electricieni și firme de instalații electrice, cu machetă grafică A4 identică 1:1 cu formularul profesional de deviz.

![Deviz Preview](https://img.shields.io/badge/Status-Gata%20de%20Utilizare-emerald?style=for-the-badge)
![React](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

---

## ✨ Funcționalități Principale

- 📄 **Machetă A4 de Înaltă Fidelitate**:
  - Banner proeminent portocaliu cu **TOTAL DEVIZ**.
  - Logo electrician personalizabil + Titlu DEVIZ, număr deviz, dată emitere și valabilitate.
  - Date complete Furnizor & Client pe 2 coloane.
  - Tabel structurat cu articole, cantități, prețuri unitare și rânduri de calcul secundare (ex: *7 ore × 62,50 lei/ora*).
  - Casetă dedicată pentru **Detalii Lucrări Incluse** (pe apartamente, camere, spații).
  - Mențiune legală/clauze privind manopera și materialele.
  - Semnături (reprezentant și acceptare client) + bară inferioară.

- 👥 **Agendă & Gestiune Clienți**:
  - Salvare clienți frecvenți în agendă direct din formular sau din modulul dedicat de Clienți.
  - Bară de selectare rapidă cu autofill instant pentru Nume, CIF, Reg. Com., Adresă, Telefon și Email.
  - Căutare rapidă, editare și notițe interne per client.

- ⚡ **Catalog Servicii Electrician Încorporat**:
  - Peste 15 operațiuni uzuale preconfigurate (prize/întrerupătoare, corpuri de iluminat simple/suspendate/benzi LED, tablouri electrice, siguranțe, șanțuri, tras cablu, racordare electrocasnice, manoperă orară, diagnoză, măsurători PRAM).

- 🖨️ **Tipărire & Salvare Directă ca PDF**:
  - Stilizare CSS `@media print` calibrată milimetric pentru format A4 portrait, eliminând toate elementele de interfață web la tipărire sau salvare ca PDF.

- 💬 **Trimitere Rapidă pe WhatsApp**:
  - Generare automată a unui rezumat formatat cu emoji-uri și totaluri, deschizând direct conversația pe numărul de telefon al clientului.

- 💾 **Istoric Devize & Backup Local**:
  - Salvare automată locală (`localStorage`).
  - Filtrare pe statusuri (*Ciornă*, *Trimis*, *Acceptat*, *Refuzat*, *Finalizat*, *Încasat*), duplicare deviz și funcție de Export/Import fișier backup JSON.

- ⚙️ **Setări Profil Furnizor**:
  - Datele firmei/PFA-ului tău (CIF, Reg. Com., IBAN, Bancă, Adresă, Reprezentant, Logo) se configurează o singură dată și apar pe toate devizele noi.

---

## 🚀 Rulare & Instalare

1. **Instalare dependențe**:
   ```bash
   npm install
   ```

2. **Pornire server de dezvoltare**:
   ```bash
   npm run dev
   ```
   Aplicația va fi accesibilă la `http://localhost:5173`.

3. **Build pentru producție**:
   ```bash
   npm run build
   ```

---

## 🛠️ Tehnologii Utilizate

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Lucide React Icons**

---

Licență: MIT

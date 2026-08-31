export interface DevizItem {
  id: string;
  description: string;
  subtext?: string;
  um: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface CompanyProfile {
  name: string;
  cif: string;
  regCom: string;
  address: string;
  iban: string;
  bank: string;
  phone?: string;
  email?: string;
  representative: string;
  brandTitle: string;
  website: string;
  logoUrl?: string;
}

export interface ClientProfile {
  id?: string;
  name: string;
  cif: string;
  regCom?: string;
  address: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt?: string;
}

export type DevizStatus = 'ciorna' | 'trimis' | 'acceptat' | 'refuzat' | 'finalizat' | 'incasat';

export interface Deviz {
  id: string;
  number: string;
  date: string;
  validityDays: number;
  furnizor: CompanyProfile;
  client: ClientProfile;
  items: DevizItem[];
  showDetails?: boolean;
  selectedPositions?: number[];
  detailsTitle: string;
  details: string;
  disclaimer: string;
  status: DevizStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogItem {
  id: string;
  category: 'priza_intrerupator' | 'iluminat' | 'tablouri' | 'trasee_cabluri' | 'manopera' | 'altele';
  categoryLabel: string;
  name: string;
  defaultUm: string;
  defaultPrice: number;
  defaultSubtext?: string;
  description?: string;
}

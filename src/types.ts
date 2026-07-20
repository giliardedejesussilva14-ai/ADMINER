/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MetaAd {
  id: string;
  pageName: string;
  pageLogoUrl?: string;
  country: string;
  language: string;
  category: string;
  startDate: string;
  primaryText: string;
  adLink: string;
  landingPageUrl: string;
  mediaType: "video" | "image" | "carousel";
  mediaUrl: string;
  videoDuration?: string;
  carouselImages?: string[];
  isActive: boolean;
}

export type CollectionType = 
  | "Emagrecimento"
  | "Renda Extra"
  | "Concurso"
  | "Relacionamento"
  | "Pets"
  | "Dropshipping"
  | "PLR"
  | "E-commerce";

export type FolderType = 
  | "Clientes"
  | "Projetos"
  | "Produtos"
  | "Concorrentes"
  | "Afiliados";

export interface SavedAd {
  id: string;
  ad: MetaAd;
  collections: CollectionType[];
  folder?: FolderType;
  tags: string[];
  notes: string;
  savedAt: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  keyword: string;
  country: string;
  mediaType: string;
  createdAt: string;
}

export interface Source {
  title: string;
  url: string;
}

export interface GunplaInfo {
  id: string;
  name: string;
  grade: string;
  scale: string;
  series: string;
  release_date: string;
  price: string;
  description: string;
  tags: string[];
}

export interface SearchResult {
  items: GunplaInfo[];
  sources: Source[];
}

export enum SearchState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
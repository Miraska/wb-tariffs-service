export interface WBTariffResponse {
  data: {
    [date: string]: {
      [threshold: string]: number;
    };
  };
}

export interface TariffRecord {
  id?: number;
  date: string;
  threshold: string;
  value: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface GoogleSheetsConfig {
  serviceAccountEmail: string;
  privateKey: string;
  sheetIds: string[];
}
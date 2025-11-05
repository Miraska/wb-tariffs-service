import axios from 'axios';
import { WBTariffResponse, TariffRecord } from '../types';

export class WBApiService {
  private readonly apiUrl: string;
  private readonly token: string;

  constructor() {
    this.apiUrl = process.env.WB_API_URL!;
    this.token = process.env.WB_API_TOKEN!;
  }

  async getTariffs(): Promise<WBTariffResponse> {
    try {
      const response = await axios.get<WBTariffResponse>(this.apiUrl, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching WB tariffs:', error);
      throw error;
    }
  }

  transformTariffsData(response: WBTariffResponse): TariffRecord[] {
    const records: TariffRecord[] = [];
    const today = new Date().toISOString().split('T')[0];

    for (const [date, thresholds] of Object.entries(response.data)) {
      for (const [threshold, value] of Object.entries(thresholds)) {
        records.push({
          date,
          threshold,
          value,
        });
      }
    }

    return records;
  }
}
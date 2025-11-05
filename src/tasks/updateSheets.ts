import db from '../db';
import { GoogleSheetsService } from '../services/googleSheets';

export class UpdateSheetsTask {
  private googleSheetsService: GoogleSheetsService;

  constructor() {
    this.googleSheetsService = new GoogleSheetsService();
  }

  async execute(): Promise<void> {
    try {
      console.log('Starting Google Sheets update...');

      // Получаем актуальные данные за сегодня
      const today = new Date().toISOString().split('T')[0];
      
      const tariffs = await db('tariffs')
        .where('date', today)
        .select('date', 'threshold', 'value')
        .orderBy('value', 'asc');

      if (tariffs.length === 0) {
        console.log('No tariff data found for today');
        return;
      }

      await this.googleSheetsService.updateAllSheets(tariffs);
      
      console.log(`Successfully updated Google Sheets with ${tariffs.length} records`);
    } catch (error) {
      console.error('Error in UpdateSheetsTask:', error);
      throw error;
    }
  }
}
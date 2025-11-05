import db from '../db';
import { WBApiService } from '../services/wbApi';

export class UpdateTariffsTask {
  private wbApiService: WBApiService;

  constructor() {
    this.wbApiService = new WBApiService();
  }

  async execute(): Promise<void> {
    try {
      console.log('Starting tariffs update...');
      
      const tariffsData = await this.wbApiService.getTariffs();
      const records = this.wbApiService.transformTariffsData(tariffsData);

      // Вставляем или обновляем записи для текущего дня
      for (const record of records) {
        await db('tariffs')
          .insert(record)
          .onConflict(['date', 'threshold'])
          .merge({
            value: record.value,
            updated_at: new Date(),
          });
      }

      console.log(`Successfully updated ${records.length} tariff records`);
    } catch (error) {
      console.error('Error in UpdateTariffsTask:', error);
      throw error;
    }
  }
}
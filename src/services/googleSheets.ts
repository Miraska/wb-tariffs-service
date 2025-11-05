import { google } from 'googleapis';
import { GoogleSheetsConfig } from '../types';

export class GoogleSheetsService {
  private auth: any;
  private sheets: any;
  private config: GoogleSheetsConfig;

  constructor() {
    this.config = {
      serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!,
      privateKey: process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
      sheetIds: process.env.GOOGLE_SHEET_IDS!.split(','),
    };

    this.auth = new google.auth.JWT(
      this.config.serviceAccountEmail,
      undefined,
      this.config.privateKey,
      ['https://www.googleapis.com/auth/spreadsheets']
    );

    this.sheets = google.sheets({ version: 'v4', auth: this.auth });
  }

  async updateSheet(sheetId: string, data: any[]) {
    try {
      // Сортируем данные по возрастанию коэффициента
      const sortedData = data.sort((a, b) => a.value - b.value);

      // Подготавливаем данные для записи
      const values = [
        ['Дата', 'Порог', 'Значение'], // Заголовки
        ...sortedData.map(record => [record.date, record.threshold, record.value.toString()])
      ];

      await this.sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: 'stocks_coefs!A1:C',
        valueInputOption: 'RAW',
        requestBody: {
          values: values,
        },
      });

      console.log(`Successfully updated sheet ${sheetId}`);
    } catch (error) {
      console.error(`Error updating sheet ${sheetId}:`, error);
      throw error;
    }
  }

  async updateAllSheets(data: any[]) {
    const promises = this.config.sheetIds.map(sheetId => 
      this.updateSheet(sheetId, data)
    );
    
    await Promise.all(promises);
  }
}
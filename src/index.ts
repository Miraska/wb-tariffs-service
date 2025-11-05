import 'dotenv/config';
import { CronJob } from 'cron';
import { UpdateTariffsTask } from './tasks/updateTariffs';
import { UpdateSheetsTask } from './tasks/updateSheets';

class Application {
  private updateTariffsTask: UpdateTariffsTask;
  private updateSheetsTask: UpdateSheetsTask;

  constructor() {
    this.updateTariffsTask = new UpdateTariffsTask();
    this.updateSheetsTask = new UpdateSheetsTask();
    this.validateEnvironment();
  }

  private validateEnvironment() {
    const requiredEnvVars = [
      'WB_API_TOKEN',
      'GOOGLE_SERVICE_ACCOUNT_EMAIL',
      'GOOGLE_PRIVATE_KEY',
      'GOOGLE_SHEET_IDS'
    ];

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
  }

  async start() {
    console.log('Starting WB Tariffs Service...');

    // Запускаем задачи сразу при старте
    await this.runInitialTasks();

    // Настраиваем крон-задачи
    // Ежечасное обновление тарифов (в 0 минут каждого часа)
    new CronJob('0 * * * *', async () => {
      await this.updateTariffsTask.execute();
    }).start();

    // Обновление Google Sheets каждые 2 часа (в 30 минут каждого нечетного часа)
    new CronJob('30 */2 * * *', async () => {
      await this.updateSheetsTask.execute();
    }).start();

    console.log('Cron jobs scheduled:');
    console.log('- Tariffs update: every hour at 0 minutes');
    console.log('- Google Sheets update: every 2 hours at 30 minutes');

    // Простой HTTP сервер для health checks
    const http = require('http');
    const server = http.createServer((req: any, res: any) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'OK', timestamp: new Date().toISOString() }));
    });

    const port = process.env.PORT || 3000;
    server.listen(port, () => {
      console.log(`Health check server running on port ${port}`);
    });
  }

  private async runInitialTasks() {
    try {
      console.log('Running initial tasks...');
      await this.updateTariffsTask.execute();
      await this.updateSheetsTask.execute();
    } catch (error) {
      console.error('Error running initial tasks:', error);
    }
  }
}

// Запуск приложения
const app = new Application();
app.start().catch(console.error);
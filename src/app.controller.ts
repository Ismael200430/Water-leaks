import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  // Responde en http://<dominio>/ y sirve como "health check" del despliegue.
  @Get()
  health() {
    return {
      name: 'AguaFix API',
      status: 'ok',
      version: '1.0.4',
      timestamp: new Date().toISOString(),
    };
  }
}

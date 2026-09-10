import { Injectable, Logger } from '@nestjs/common';
import { ReportsRepository } from './reports.repository';
import { CreateReportDto } from './dto/create-report.dto';
import { Report } from './entities/report.entity';
import { EmailService } from '../email/email.service';
import { generateReportTemplate } from './templates/report.template';
import { envs } from '../config/envs';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private readonly reportsRepository: ReportsRepository,
    private readonly emailService: EmailService,
  ) {}

  async create(dto: CreateReportDto): Promise<Report> {
    const report = this.reportsRepository.create(dto);
    const savedReport = await this.reportsRepository.save(report);

    // Enviar el correo de aviso a la cuadrilla de mantenimiento.
    // Si el envio falla, no se revierte el reporte ya guardado, solo se
    // registra el error para no bloquear al ciudadano que esta reportando.
    try {
      const html = generateReportTemplate(dto);
      await this.emailService.sendEmail(
        envs.maintenanceCrewEmail,
        `Nueva fuga de agua reportada - ${dto.severity.toUpperCase()}`,
        html,
      );
    } catch (error) {
      this.logger.error(
        `El reporte #${savedReport.id} se guardo, pero fallo el envio del correo: ${error.message}`,
      );
    }

    return savedReport;
  }

  findAll(): Promise<Report[]> {
    return this.reportsRepository.findAll();
  }
}

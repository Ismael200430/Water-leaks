import { Injectable, Logger } from '@nestjs/common';
import { ReportsRepository } from './reports.repository';
import { CreateReportDto } from './dto/create-report.dto';
import { Report } from './entities/report.entity';
import { EmailService } from '../email/email.service';
import { StorageService } from '../storage/storage.service';
import { generateReportTemplate } from './templates/report.template';
import { envs } from '../config/envs';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private readonly reportsRepository: ReportsRepository,
    private readonly emailService: EmailService,
    private readonly storageService: StorageService,
  ) {}

  async create(dto: CreateReportDto, photo: Express.Multer.File): Promise<Report> {
    // 1. Subir la foto a la carpeta "reports/" del bucket de S3
    const photoUrl = await this.storageService.uploadFile(photo, 'reports/');

    // 2. Guardar el reporte con la URL de la foto
    const report = this.reportsRepository.create(dto, photoUrl);
    const savedReport = await this.reportsRepository.save(report);

    // 3. Avisar a la cuadrilla por correo. Si el envio falla, el reporte ya
    // quedo guardado: solo se registra el error.
    try {
      const html = generateReportTemplate(dto, photoUrl);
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

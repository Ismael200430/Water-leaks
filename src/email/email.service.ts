import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { envs } from '../config/envs';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: envs.mailHost,
      port: envs.mailPort,
      secure: envs.mailSecure,
      auth: {
        user: envs.mailUser,
        pass: envs.mailPassword,
      },
    });
  }

  /**
   * Envia un correo electronico.
   * @param to destinatario(s), separados por coma si son varios
   * @param subject asunto del correo
   * @param template contenido HTML del correo
   */
  async sendEmail(to: string, subject: string, template: string): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: envs.mailFrom,
        to,
        subject,
        html: template,
      });
      this.logger.log(`Correo enviado a ${to} - asunto: "${subject}"`);
    } catch (error) {
      this.logger.error(`Error al enviar correo a ${to}: ${error.message}`);
      throw error;
    }
  }
}

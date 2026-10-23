import { CreateReportDto } from '../dto/create-report.dto';

const severityLabels: Record<string, { label: string; color: string }> = {
  low: { label: 'Baja', color: '#2e7d32' },
  medium: { label: 'Media', color: '#ed6c02' },
  high: { label: 'Alta', color: '#d32f2f' },
};

// Evita que texto escrito por el ciudadano se interprete como HTML en el correo.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Genera el HTML del correo enviado a la cuadrilla de mantenimiento
 * cuando un ciudadano reporta una fuga de agua.
 */
export function generateReportTemplate(dto: CreateReportDto, photoUrl: string): string {
  const severityInfo = severityLabels[dto.severity] ?? {
    label: dto.severity,
    color: '#555555',
  };

  return `
  <!DOCTYPE html>
  <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Nuevo reporte de fuga de agua</title>
    </head>
    <body style="margin:0; padding:0; background-color:#f2f4f6; font-family: Arial, Helvetica, sans-serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f2f4f6; padding:24px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; background-color:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 1px 3px rgba(0,0,0,0.1);">
              <tr>
                <td style="background-color:#0d47a1; padding:20px 24px;">
                  <h1 style="margin:0; color:#ffffff; font-size:20px;">💧 AguaFix - Nuevo reporte de fuga</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:24px;">
                  <p style="margin:0 0 16px 0; color:#333333; font-size:14px;">
                    Se ha registrado un nuevo reporte ciudadano de fuga de agua en la via publica.
                    A continuacion los detalles:
                  </p>

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse; font-size:14px; color:#333333;">
                    <tr>
                      <td style="padding:10px 12px; border:1px solid #e0e0e0; background-color:#fafafa; width:160px; font-weight:bold;">Direccion</td>
                      <td style="padding:10px 12px; border:1px solid #e0e0e0;">${escapeHtml(dto.address)}</td>
                    </tr>
                    <tr>
                      <td style="padding:10px 12px; border:1px solid #e0e0e0; background-color:#fafafa; font-weight:bold;">Descripcion</td>
                      <td style="padding:10px 12px; border:1px solid #e0e0e0;">${escapeHtml(dto.description)}</td>
                    </tr>
                    <tr>
                      <td style="padding:10px 12px; border:1px solid #e0e0e0; background-color:#fafafa; font-weight:bold;">Severidad</td>
                      <td style="padding:10px 12px; border:1px solid #e0e0e0;">
                        <span style="display:inline-block; padding:4px 10px; border-radius:12px; background-color:${severityInfo.color}; color:#ffffff; font-size:12px; font-weight:bold;">
                          ${severityInfo.label}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:10px 12px; border:1px solid #e0e0e0; background-color:#fafafa; font-weight:bold;">Telefono de contacto</td>
                      <td style="padding:10px 12px; border:1px solid #e0e0e0;">${escapeHtml(dto.reporterPhone)}</td>
                    </tr>
                  </table>

                  <p style="margin:24px 0 8px 0; color:#333333; font-size:14px; font-weight:bold;">Foto de la fuga</p>
                  <img src="${escapeHtml(photoUrl)}" alt="Foto de la fuga reportada" width="552" style="display:block; width:100%; max-width:552px; height:auto; border:1px solid #e0e0e0; border-radius:6px;" />

                  <p style="margin:24px 0 0 0; color:#777777; font-size:12px;">
                    Este correo fue generado automaticamente por el sistema AguaFix del municipio.
                    Favor de atender el reporte a la brevedad.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;
}

import { IsIn, IsNotEmpty, IsString, Matches } from 'class-validator';
import { ReportSeverity } from '../entities/report.entity';

export class CreateReportDto {
  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsIn(['low', 'medium', 'high'], {
    message: 'severity debe ser uno de los siguientes valores: low, medium, high',
  })
  severity: ReportSeverity;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9+\s()-]{7,20}$/, {
    message: 'reporterPhone debe ser un numero de telefono valido',
  })
  reporterPhone: string;
}

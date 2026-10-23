import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { Report } from './entities/report.entity';

const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5 MB (multer guarda en memoria por defecto)

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: MAX_PHOTO_SIZE },
      fileFilter: (_req, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
          return callback(
            new BadRequestException('El archivo "photo" debe ser una imagen'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  create(
    @Body() createReportDto: CreateReportDto,
    @UploadedFile() photo: Express.Multer.File,
  ): Promise<Report> {
    if (!photo) {
      throw new BadRequestException('La foto de la fuga es obligatoria (campo "photo")');
    }
    return this.reportsService.create(createReportDto, photo);
  }

  @Get()
  findAll(): Promise<Report[]> {
    return this.reportsService.findAll();
  }
}

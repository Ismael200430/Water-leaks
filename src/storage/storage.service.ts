import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import { extname } from 'path';
import { envs } from '../config/envs';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3: S3Client;

  constructor() {
    // Con llaves en el .env (desarrollo local) se usan tal cual; sin llaves
    // (EC2) el SDK toma las credenciales del rol IAM de la instancia.
    const hasKeys = envs.awsAccessKeyId && envs.awsSecretAccessKey;
    this.s3 = new S3Client({
      region: envs.awsRegion,
      ...(hasKeys && {
        credentials: {
          accessKeyId: envs.awsAccessKeyId as string,
          secretAccessKey: envs.awsSecretAccessKey as string,
        },
      }),
    });
  }

  /**
   * Sube un archivo al bucket de S3 y regresa su URL publica.
   * @param file archivo recibido por multer (en memoria)
   * @param folder carpeta dentro del bucket, por ejemplo "reports/"
   */
  async uploadFile(file: Express.Multer.File, folder: string): Promise<string> {
    const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
    const extension = extname(file.originalname).toLowerCase();
    const key = `${cleanFolder}/${randomUUID()}${extension}`;

    try {
      await this.s3.send(
        new PutObjectCommand({
          Bucket: envs.awsS3Bucket,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );
    } catch (error) {
      this.logger.error(`Error al subir "${key}" a S3: ${error.message}`);
      throw new InternalServerErrorException('No se pudo subir la foto al almacenamiento');
    }

    return `https://${envs.awsS3Bucket}.s3.${envs.awsRegion}.amazonaws.com/${key}`;
  }
}

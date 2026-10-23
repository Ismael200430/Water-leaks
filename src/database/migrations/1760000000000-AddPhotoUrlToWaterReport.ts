import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPhotoUrlToWaterReport1760000000000 implements MigrationInterface {
  name = 'AddPhotoUrlToWaterReport1760000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // DEFAULT '' para no romper los reportes que ya existen del primer parcial.
    await queryRunner.query(
      `ALTER TABLE "WATER_REPORT" ADD "photo_url" character varying NOT NULL DEFAULT ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "WATER_REPORT" ADD "repair_photo_url" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "WATER_REPORT" DROP COLUMN "repair_photo_url"`);
    await queryRunner.query(`ALTER TABLE "WATER_REPORT" DROP COLUMN "photo_url"`);
  }
}

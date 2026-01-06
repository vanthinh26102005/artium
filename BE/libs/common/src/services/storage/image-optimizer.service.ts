import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';

export interface ImageOptimizationOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png';
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
}

export interface OptimizedImage {
  buffer: Buffer;
  width: number;
  height: number;
  format: string;
  size: number;
}

@Injectable()
export class ImageOptimizerService {
  private readonly logger = new Logger(ImageOptimizerService.name);
  private readonly defaultMaxWidth: number;
  private readonly defaultMaxHeight: number;
  private readonly defaultQuality: number;

  constructor(private readonly configService: ConfigService) {
    this.defaultMaxWidth = this.configService.get<number>('IMAGE_MAX_WIDTH', 2000);
    this.defaultMaxHeight = this.configService.get<number>('IMAGE_MAX_HEIGHT', 2000);
    this.defaultQuality = this.configService.get<number>('IMAGE_QUALITY', 80);
  }

  async optimizeImage(
    input: Buffer | Express.Multer.File,
    options?: ImageOptimizationOptions,
  ): Promise<OptimizedImage> {
    const requestId = Date.now().toString();
    this.logger.log(`[${requestId}] Optimizing image`);

    try {
      const buffer = Buffer.isBuffer(input) ? input : input.buffer;

      const {
        maxWidth = this.defaultMaxWidth,
        maxHeight = this.defaultMaxHeight,
        quality = this.defaultQuality,
        format = 'webp',
        fit = 'inside',
      } = options || {};

      let pipeline = sharp(buffer);

      const metadata = await pipeline.metadata();
      this.logger.log(
        `[${requestId}] Original image: ${metadata.width}x${metadata.height}, format=${metadata.format}, size=${buffer.length}`
      );

      pipeline = pipeline.resize(maxWidth, maxHeight, {
        fit,
        withoutEnlargement: true,
      });

      let outputBuffer: Buffer;
      switch (format) {
        case 'webp':
          pipeline = pipeline.webp({ quality });
          break;
        case 'jpeg':
          pipeline = pipeline.jpeg({ quality, progressive: true });
          break;
        case 'png':
          pipeline = pipeline.png({ quality, compressionLevel: 9 });
          break;
        default:
          throw new BadRequestException(`Unsupported format: ${format}`);
      }

      outputBuffer = await pipeline.toBuffer();
      const outputMetadata = await sharp(outputBuffer).metadata();

      const result: OptimizedImage = {
        buffer: outputBuffer,
        width: outputMetadata.width || 0,
        height: outputMetadata.height || 0,
        format: format,
        size: outputBuffer.length,
      };

      const compressionRatio = ((1 - result.size / buffer.length) * 100).toFixed(2);
      this.logger.log(
        `[${requestId}] Optimized: ${result.width}x${result.height}, size=${result.size} (${compressionRatio}% smaller)`
      );

      return result;
    } catch (error) {
      this.logger.error(`[${requestId}] Image optimization failed`, error);
      throw new BadRequestException('Failed to optimize image');
    }
  }

  async createThumbnail(
    input: Buffer | Express.Multer.File,
    width: number = 300,
    height: number = 300,
  ): Promise<OptimizedImage> {
    return this.optimizeImage(input, {
      maxWidth: width,
      maxHeight: height,
      quality: 70,
      format: 'webp',
      fit: 'cover',
    });
  }

  async createMultipleSizes(
    input: Buffer | Express.Multer.File,
    sizes: { name: string; width: number; height: number }[],
  ): Promise<Record<string, OptimizedImage>> {
    const buffer = Buffer.isBuffer(input) ? input : input.buffer;
    const results: Record<string, OptimizedImage> = {};

    await Promise.all(
      sizes.map(async ({ name, width, height }) => {
        results[name] = await this.optimizeImage(buffer, {
          maxWidth: width,
          maxHeight: height,
          format: 'webp',
        });
      })
    );

    return results;
  }

  async extractMetadata(input: Buffer | Express.Multer.File) {
    const buffer = Buffer.isBuffer(input) ? input : input.buffer;
    return sharp(buffer).metadata();
  }

  async validateImage(input: Buffer | Express.Multer.File): Promise<boolean> {
    try {
      const buffer = Buffer.isBuffer(input) ? input : input.buffer;
      await sharp(buffer).metadata();
      return true;
    } catch (error) {
      this.logger.warn('Invalid image file', error);
      return false;
    }
  }
}

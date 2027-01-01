import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// Global: інші модулі отримують PrismaService без імпорту цього модуля
@Global()
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class PrismaModule {}

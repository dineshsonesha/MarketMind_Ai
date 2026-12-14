import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProvidersModule } from './modules/providers/providers.module.js';
import { InstrumentsModule } from './modules/instruments/instruments.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { MarketDataModule } from './modules/market-data/market-data.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { WatchlistsModule } from './modules/watchlists/watchlists.module.js';
import { AlertsModule } from './modules/alerts/alerts.module.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { CommunityModule } from './modules/community/community.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProvidersModule,
    InstrumentsModule,
    CategoriesModule,
    MarketDataModule,
    WatchlistsModule,
    AlertsModule,
    AdminModule,
    CommunityModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

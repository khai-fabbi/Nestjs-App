import { Module, ClassSerializerInterceptor } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SharedModule } from './shared/shared.module';
import { AuthModule } from './routers/auth/auth.module';
import { PostsModule } from './routers/posts/posts.module';
import { APP_INTERCEPTOR } from '@nestjs/core';

@Module({
  imports: [SharedModule, AuthModule, PostsModule],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
  ],
})
export class AppModule {}

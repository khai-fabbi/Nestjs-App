import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common';
import { LoggingInterceptor } from './shared/interceptor/logging.interceptor';
import { TransformInterceptor } from './shared/interceptor/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app
    .useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory(errors) {
          return new UnprocessableEntityException(
            errors.map((error) => {
              return {
                field: error.property,
                error: Object.values(
                  error.constraints as Record<string, string>,
                ).join(', '),
              };
            }),
          );
        },
      }),
    )
    .setGlobalPrefix('api');
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalInterceptors(new TransformInterceptor());
  await app.listen(process.env.PORT ?? 8080);
  console.log(`Server is running on port ${process.env.PORT ?? 8080}`);
}
bootstrap();

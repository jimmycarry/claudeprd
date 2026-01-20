import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.setGlobalPrefix('api');
    app.enableCors();

    await app.listen(5070);
    console.log('🚀 Server is running on http://localhost:5070');
    app.enableShutdownHooks();
}
bootstrap();

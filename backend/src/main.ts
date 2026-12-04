import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  const trustedProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0);
  if (Number.isInteger(trustedProxyHops) && trustedProxyHops > 0) {
    const httpServer = app.getHttpAdapter().getInstance() as { set: (name: string, value: number) => void };
    httpServer.set('trust proxy', trustedProxyHops);
  }
  app.use(cookieParser());
  app.enableCors({ origin: (process.env.FRONTEND_URL ?? 'http://localhost:3000').split(','), credentials: true });
  // Lightweight per-process protection; use a shared Redis store before horizontal scaling.
  const buckets = new Map<string, { count: number; resetAt: number }>();
  app.use((request: { path?: string; url?: string; ip?: string; socket?: { remoteAddress?: string } }, response: { setHeader: (name: string, value: string) => void; status: (code: number) => { json: (body: unknown) => void } }, next: () => void) => {
    const now = Date.now();
    const route = request.path ?? request.url ?? '/';
    const authRoute = route.includes('/auth/login') || route.includes('/auth/register') || route.includes('/auth/refresh');
    const key = String(request.ip ?? request.socket?.remoteAddress ?? 'unknown') + ':' + (authRoute ? route : 'api');
    const limit = authRoute ? 10 : 120;
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) { bucket = { count: 0, resetAt: now + 60_000 }; buckets.set(key, bucket); }
    bucket.count += 1;
    if (bucket.count > limit) { response.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000))); response.status(429).json({ statusCode: 429, message: 'Too many requests. Please try again shortly.' }); return; }
    if (buckets.size > 10_000) for (const [entry, value] of buckets) if (value.resetAt <= now) buckets.delete(entry);
    next();
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  const swagger = new DocumentBuilder().setTitle('WOWgAIm API').setDescription('API for the WOWgAIm social gaming platform').setVersion('1.0').addBearerAuth().build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger));
  await app.listen(Number(process.env.PORT ?? 4000));
}
void bootstrap();

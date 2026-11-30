import { INestApplication, VersioningType } from '@nestjs/common';

/**
 * Configuration globale de l'application, partagée par main.ts et les tests e2e
 * pour que les tests utilisent exactement les mêmes routes que le serveur.
 */
export function configureApp(app: INestApplication): void {
  // Toutes les routes commencent par /api
  app.setGlobalPrefix('api');
  // Versionnement par URI : @Controller({ path: 'pilotes', version: '1' }) → /api/v1/pilotes
  app.enableVersioning({ type: VersioningType.URI });
}

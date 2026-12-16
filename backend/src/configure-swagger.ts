    import { INestApplication } from '@nestjs/common';
    import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

    export function configureSwagger(app: INestApplication): void {
      const config = new DocumentBuilder()
      .setTitle('FormulaTrack Api')
      .setDescription(
        "API REST pour l'application de FormulaTrack.",
      )
      .setVersion('1.0.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          in: 'header',
        },
        'bearer',
      )
      .addTag('Auth', 'Authentification')
      .addTag('Pilot', 'Gestion des pilotes')
      .addTag('Race-Event', 'Gestion des courses')
      .addTag('Track', 'Gestion des circuits')
      .addTag('User', 'Gestion des utilisateurs et favoris.')
      .addTag('Session', 'Gestion des sessions')
      .addTag('Grand-Prix', 'Gestion des grand-prix')
      .addTag('Lap', 'Gestion des tours.')
      .addTag('Layout', 'Gestion des layouts.')
      .addTag('Sessions - Résultats', 'Gestion des résultats de sessions.')
      .addTag('Lap', 'Gestion des laps.')

      .build();

      const documentFactory = () =>
        SwaggerModule.createDocument(app, config);

      SwaggerModule.setup('docs', app, documentFactory, {
        jsonDocumentUrl: 'docs/openapi.json',
        customSiteTitle: 'FormulaTrack Api - Documentation',
      });
    }
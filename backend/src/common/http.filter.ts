import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ProblemDetailsDto } from './problems-details.dto.js';

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const body = isHttp ? exception.getResponse() : undefined;
    const message = typeof body === 'string' ? body : (body as { message?: string | string[] } | undefined)?.message;

    const problem: ProblemDetailsDto = {
      type: 'about:blank',
      title: HttpStatus[status] ?? 'Error',
      status,
      detail: Array.isArray(message) ? 'Les données envoyées sont invalides' : (message ?? 'Erreur interne du serveur'),
      instance: request.url,
      errors: Array.isArray(message) ? message : undefined,
    };

    if (status >= 500) {
      this.logger.error(`${request.method} ${request.url} -> ${status}`, exception instanceof Error ? exception.stack : String(exception));
    } else {
      this.logger.warn(`${request.method} ${request.url} -> ${status} : ${problem.detail}`);
    }

    response.status(status).header('Content-Type', 'application/problem+json').json(problem);
  }
}
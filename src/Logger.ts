import winston from 'winston';

export class Logger {
  private logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({ filename: 'logs/visionbot.log' })
    ]
  });

  info(message: string, meta?: any) { this.logger.info(message, meta); }
  warn(message: string, meta?: any) { this.logger.warn(message, meta); }
  error(message: string, error?: any) { this.logger.error(message, error); }
}

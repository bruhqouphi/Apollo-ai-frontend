/**
 * Frontend Logger Utility
 * Provides structured logging with different levels and production-safe output
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private isDevelopment: boolean;
  private minLevel: LogLevel;

  constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
    this.minLevel = this.isDevelopment ? LogLevel.DEBUG : LogLevel.ERROR;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.minLevel;
  }

  private formatMessage(level: string, message: string, data?: any): string {
    const timestamp = new Date().toISOString();
    const baseMessage = `[${timestamp}] [${level}] ${message}`;
    
    if (data) {
      return `${baseMessage} ${JSON.stringify(data, null, 2)}`;
    }
    
    return baseMessage;
  }

  debug(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.log(this.formatMessage('DEBUG', message, data));
    }
  }

  info(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.info(this.formatMessage('INFO', message, data));
    }
  }

  warn(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(this.formatMessage('WARN', message, data));
    }
  }

  error(message: string, error?: Error | any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      const errorData = error instanceof Error 
        ? { name: error.name, message: error.message, stack: error.stack }
        : error;
      
      console.error(this.formatMessage('ERROR', message, errorData));
      
      // In production, you might want to send errors to a monitoring service
      if (!this.isDevelopment && error) {
        // TODO: Send to error monitoring service (Sentry, LogRocket, etc.)
        // this.sendToErrorService(message, errorData);
      }
    }
  }

  // Utility method for API errors
  apiError(endpoint: string, error: any): void {
    this.error(`API Error at ${endpoint}`, error);
  }

  // Utility method for user actions (useful for analytics)
  userAction(action: string, data?: any): void {
    this.info(`User Action: ${action}`, data);
  }
}

// Create and export a singleton instance
export const logger = new Logger();

// Export default for convenience
export default logger;

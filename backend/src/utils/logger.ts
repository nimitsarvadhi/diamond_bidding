import config from '../config';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogMessage {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
}

class Logger {
  private formatMessage(level: LogLevel, message: string, data?: unknown): LogMessage {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
    };
  }

  private log(level: LogLevel, message: string, data?: unknown): void {
    const logMessage = this.formatMessage(level, message, data);

    if (config.nodeEnv === 'development') {
      const colorCodes: Record<LogLevel, string> = {
        info: '\x1b[36m',    // Cyan
        warn: '\x1b[33m',    // Yellow
        error: '\x1b[31m',   // Red
        debug: '\x1b[35m',   // Magenta
      };
      const reset = '\x1b[0m';
      const color = colorCodes[level];

      console.log(
        `${color}[${logMessage.timestamp}] [${level.toUpperCase()}]${reset} ${message}`,
        data ? data : ''
      );
    } else {
      // In production, output JSON format for log aggregation
      console.log(JSON.stringify(logMessage));
    }
  }

  info(message: string, data?: unknown): void {
    this.log('info', message, data);
  }

  warn(message: string, data?: unknown): void {
    this.log('warn', message, data);
  }

  error(message: string, data?: unknown): void {
    this.log('error', message, data);
  }

  debug(message: string, data?: unknown): void {
    if (config.nodeEnv === 'development') {
      this.log('debug', message, data);
    }
  }
}

const logger = new Logger();

export default logger;

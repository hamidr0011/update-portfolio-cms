type LogLevel = "debug" | "info" | "warn" | "error";

function write(level: LogLevel, message: string, payload?: unknown): void {
  const entry = {
    level,
    timestamp: new Date().toISOString(),
    message,
    ...(payload !== undefined ? { payload } : {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug: (message: string, payload?: unknown): void => write("debug", message, payload),
  info: (message: string, payload?: unknown): void => write("info", message, payload),
  warn: (message: string, payload?: unknown): void => write("warn", message, payload),
  error: (message: string, payload?: unknown): void => write("error", message, payload),
};

export interface ServerConfig {
  port: number;
  maxGlobalConcurrent: number;
  allowedOrigins: string[];
  allowedMethods: string[];
  allowedHeaders: string[];
  exposeHeaders: string[];
  rateLimitWindowMs: number;
  rateLimitMax: number;
  requestTimeoutMs: number;
  documentTimeoutMs: number;
}

export interface ImageConfig {
  maxFileSize: number;
  maxDimension: number;
  allowedFormats: readonly string[];
  defaultQuality: number;
  minQuality: number;
  maxQuality: number;
}

export interface DocumentConfig {
  maxFileSize: number;
  sofficePath: string;
  pythonPath: string;
  allowedOfficeExtensions: readonly string[];
}

export interface StorageConfig {
  tempDir: string;
  uploadDir: string;
  processedDir: string;
  compressedDir: string;
  resizedDir: string;
  downloadsDir: string;
  documentsDir: string;
}

export interface WorkerConfig {
  cleanupIntervalMs: number;
  maxFileAgeMs: number;
}

export interface AppConfig {
  server: ServerConfig;
  image: ImageConfig;
  document: DocumentConfig;
  storage: StorageConfig;
  worker: WorkerConfig;
}

function getEnv(key: string, fallback: string): string {
  const val = process.env[key]?.trim();
  return val && val.length > 0 ? val : fallback;
}

function getInt(key: string, fallback: number): number {
  const raw = process.env[key]?.trim();
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function loadConfig(): AppConfig {
  return {
    server: {
      port: getInt("PORT", 8080),
      maxGlobalConcurrent: getInt("MAX_GLOBAL_CONCURRENT", 4),
      allowedOrigins: parseList(
        getEnv("ALLOWED_ORIGINS", "http://localhost:5173,https://toolkits-beta.vercel.app"),
      ),
      allowedMethods: parseList(getEnv("ALLOWED_METHODS", "GET, POST, PUT, DELETE, OPTIONS")),
      allowedHeaders: parseList(
        getEnv("ALLOWED_HEADERS", "Origin, Content-Type, Authorization, Accept"),
      ),
      exposeHeaders: parseList(
        getEnv("EXPOSE_HEADERS", "Content-Length, Content-Type, Content-Disposition"),
      ),
      rateLimitWindowMs: getInt("RATE_LIMIT_WINDOW_MS", 1000),
      rateLimitMax: getInt("RATE_LIMIT_MAX", 5),
      requestTimeoutMs: getInt("REQUEST_TIMEOUT_MS", 60_000),
      documentTimeoutMs: getInt("DOCUMENT_TIMEOUT_MS", 120_000),
    },
    image: {
      maxFileSize: getInt("MAX_FILE_SIZE", 5 * 1024 * 1024),
      maxDimension: getInt("MAX_DIMENSION", 4096),
      allowedFormats: ["jpg", "jpeg", "png", "webp"],
      defaultQuality: getInt("DEFAULT_QUALITY", 80),
      minQuality: getInt("MIN_QUALITY", 1),
      maxQuality: getInt("MAX_QUALITY", 100),
    },
    document: {
      maxFileSize: getInt("MAX_DOCUMENT_FILE_SIZE", 20 * 1024 * 1024),
      sofficePath: getEnv("SOFFICE_PATH", "soffice"),
      pythonPath: getEnv("PYTHON_PATH", "python3"),
      allowedOfficeExtensions: [".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx"],
    },
    storage: {
      tempDir: getEnv("TEMP_DIR", "temp"),
      uploadDir: getEnv("UPLOAD_DIR", "temp/uploads"),
      processedDir: getEnv("PROCESSED_DIR", "temp/processed"),
      compressedDir: getEnv("COMPRESSED_DIR", "temp/compressed"),
      resizedDir: getEnv("RESIZED_DIR", "temp/resized"),
      downloadsDir: getEnv("DOWNLOADS_DIR", "temp/downloads"),
      documentsDir: getEnv("DOCUMENTS_DIR", "temp/documents"),
    },
    worker: {
      cleanupIntervalMs: getInt("CLEANUP_INTERVAL_MS", 5_000),
      maxFileAgeMs: getInt("MAX_FILE_AGE_MS", 24 * 60 * 60 * 1000),
    },
  };
}

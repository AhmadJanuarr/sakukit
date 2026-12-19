import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { AppConfig } from "../config/config.js";

export type PdfToOfficeMode = "pdf-to-word" | "pdf-to-powerpoint" | "pdf-to-excel";

function runProcess(
  command: string,
  args: string[],
  timeoutMs: number,
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill("SIGKILL");
      reject(new Error(`Proses ${command} melebihi batas waktu (${timeoutMs}ms)`));
    }, timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(new Error(`Gagal menjalankan ${command}: ${err.message}`));
    });
    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`Proses ${command} gagal (exit ${code}): ${stderr || stdout}`));
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

export async function convertOfficeToPdf(
  cfg: AppConfig,
  inputPath: string,
): Promise<{ outputPath: string; jobDir: string }> {
  const jobId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const jobDir = path.resolve(cfg.storage.documentsDir, `job-${jobId}`);
  const profileDir = path.join(jobDir, "lo-profile");
  await fs.mkdir(profileDir, { recursive: true });

  const userInstallUrl = pathToFileURL(profileDir).href;
  const args = [
    `--env:UserInstallation=${userInstallUrl}`,
    "--headless",
    "--nologo",
    "--nodefault",
    "--nofirststartwizard",
    "--convert-to",
    "pdf",
    "--outdir",
    jobDir,
    path.resolve(inputPath),
  ];

  await runProcess(cfg.document.sofficePath, args, cfg.server.documentTimeoutMs);

  const baseName = path.basename(inputPath, path.extname(inputPath));
  const outputPath = path.join(jobDir, `${baseName}.pdf`);
  await fs.access(outputPath);

  return { outputPath, jobDir };
}

export async function convertPdfToOffice(
  cfg: AppConfig,
  inputPath: string,
  mode: PdfToOfficeMode,
): Promise<{ outputPath: string; jobDir: string }> {
  const jobId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const jobDir = path.resolve(cfg.storage.documentsDir, `job-${jobId}`);
  await fs.mkdir(jobDir, { recursive: true });

  const extMap: Record<PdfToOfficeMode, string> = {
    "pdf-to-word": ".docx",
    "pdf-to-powerpoint": ".pptx",
    "pdf-to-excel": ".xlsx",
  };

  const baseName = path.basename(inputPath, path.extname(inputPath));
  const outputPath = path.join(jobDir, `${baseName}${extMap[mode]}`);
  const scriptPath = path.resolve(process.cwd(), "scripts", "pdf_converter.py");

  await runProcess(
    cfg.document.pythonPath,
    [scriptPath, mode, path.resolve(inputPath), outputPath],
    cfg.server.documentTimeoutMs,
  );

  await fs.access(outputPath);
  return { outputPath, jobDir };
}

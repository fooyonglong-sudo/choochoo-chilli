import fs from "fs";
import path from "path";

export type BackupManifest = {
  project: string;
  database: string;
  latest_backup: string;
  latest_backup_path: string;
  latest_backup_size: number;
  created_at: string;
};

const BACKUP_DIR = path.resolve(process.cwd(), "..", "..", "workspace", "backups", "chilli-commerce");
const MANIFEST_PATH = path.join(BACKUP_DIR, "manifest.json");

export function getRecoverySnapshot() {
  try {
    if (!fs.existsSync(MANIFEST_PATH)) {
      return {
        hasBackups: false,
        backupDir: BACKUP_DIR,
      };
    }

    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as BackupManifest;
    return {
      hasBackups: true,
      backupDir: BACKUP_DIR,
      manifest,
    };
  } catch {
    return {
      hasBackups: false,
      backupDir: BACKUP_DIR,
    };
  }
}

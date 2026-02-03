import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import * as os from 'node:os';
import { join } from 'node:path';

export type DailyUsageStat = {
  date: string;
  runs: number;
  total: number;
  input: number;
  output: number;
  reasoning: number;
};

const DAILY_CSV_RE = /^\d{4}-\d{2}-\d{2}\.csv$/;

function getArtifactsDir(): string {
  return (
    process.env.ARTIFACTS_DIR ??
    join(os.homedir(), 'code/zzp/codex-usage-monitor/artifacts')
  );
}

function isHeaderRow(line: string): boolean {
  return line.startsWith('timestamp,') || line.startsWith('timestamp;');
}

function safeParseInt(value: string): number | null {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

@Injectable()
export class DailyService {
  async getDailyUsage(days?: number): Promise<DailyUsageStat[]> {
    const artifactsDir = getArtifactsDir();
    if (!existsSync(artifactsDir)) return [];

    const entries = await fs.readdir(artifactsDir, { withFileTypes: true });
    const files = entries
      .filter((e) => e.isFile() && DAILY_CSV_RE.test(e.name))
      .map((e) => e.name)
      .sort();

    const selectedFiles =
      days && days > 0 ? files.slice(Math.max(0, files.length - days)) : files;

    const results: DailyUsageStat[] = [];
    for (const fileName of selectedFiles) {
      const date = fileName.replace(/\.csv$/, '');
      const filePath = join(artifactsDir, fileName);
      results.push(await this.aggregateOneFile(date, filePath));
    }

    results.sort((a, b) => a.date.localeCompare(b.date));
    return results;
  }

  private async aggregateOneFile(
    date: string,
    filePath: string,
  ): Promise<DailyUsageStat> {
    let content = '';
    try {
      content = await fs.readFile(filePath, 'utf8');
    } catch {
      return { date, runs: 0, total: 0, input: 0, output: 0, reasoning: 0 };
    }

    let runs = 0;
    let total = 0;
    let input = 0;
    let output = 0;
    let reasoning = 0;

    const lines = content.split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || isHeaderRow(line)) continue;
      const parts = line.split(',');
      if (parts.length < 6) continue;

      const totalVal = safeParseInt(parts[2] ?? '');
      const inputVal = safeParseInt(parts[3] ?? '');
      const outputVal = safeParseInt(parts[4] ?? '');
      const reasoningVal = safeParseInt(parts[5] ?? '');
      if (
        totalVal === null ||
        inputVal === null ||
        outputVal === null ||
        reasoningVal === null
      ) {
        continue;
      }

      runs += 1;
      total += totalVal;
      input += inputVal;
      output += outputVal;
      reasoning += reasoningVal;
    }

    return { date, runs, total, input, output, reasoning };
  }
}

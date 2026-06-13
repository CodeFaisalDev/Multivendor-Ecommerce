import { defineConfig } from 'drizzle-kit';
import * as fs from 'fs';
import * as path from 'path';

let databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf-8');
      const match = envContent.match(/DATABASE_URL=['"]?([^'\s"]+)['"]?/);
      if (match && match[1]) {
        databaseUrl = match[1];
      }
    }
  } catch (err) {
    console.error('Failed to load DATABASE_URL from .env.local:', err);
  }
}

if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing. Please define it in your .env.local file.');
}

export default defineConfig({
  schema: './app/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: databaseUrl,
  },
});

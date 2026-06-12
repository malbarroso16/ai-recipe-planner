import { homedir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

const dir = join(homedir(), '.config', 'recipe-planner');
const file = join(dir, 'config.json');

interface Config {
  token?: string;
  baseUrl: string;
}

function read(): Config {
  if (!existsSync(file)) return { baseUrl: 'http://localhost:3000' };
  return JSON.parse(readFileSync(file, 'utf8'));
}

function write(cfg: Config) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify(cfg, null, 2));
}

export const getToken = () => read().token;
export const getBaseUrl = () => process.env.RECIPE_API_URL ?? read().baseUrl;
export const setToken = (token: string) => write({ ...read(), token });
export const clearToken = () => {
  const cfg = read();
  delete cfg.token;
  write(cfg);
};

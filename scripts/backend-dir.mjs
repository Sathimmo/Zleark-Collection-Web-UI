// The folder of the backend: BACKEND_DIR, or the folder above when this app is in the backend repo, or Zleark-Collection-API next to it.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const app = resolve(import.meta.dirname, '..');
const found = [process.env.BACKEND_DIR, resolve(app, '..'), resolve(app, '../Zleark-Collection-API')]
  .find((dir) => dir && existsSync(resolve(dir, 'infra/keycloak/realm-export.json')));
if (!found) throw new Error('The backend folder is not found. Set BACKEND_DIR to it.');

export const REALM_FILE = resolve(found, 'infra/keycloak/realm-export.json');

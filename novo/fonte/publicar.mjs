// Copia o build (dist/) para a pasta site/, que é a que o Netlify publica. Não apaga nada que já existe em site/.
import { cp } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
await cp(join(raiz, 'dist'), join(raiz, '..', 'site'), { recursive: true });
console.log('dist/ copiado para site/');

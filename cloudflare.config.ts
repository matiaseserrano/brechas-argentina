import { conCuenta, config } from './scripts/config.mjs'
import { provisorio, sitio } from './src/data/sitio.ts'
import { bindings, defineConfig, exports } from 'cf/config'

if (conCuenta && provisorio)
  throw new Error('Definí el nombre y el dominio en src/data/sitio.ts antes de desplegar')

export default defineConfig({
  accountId: config.accountId,
  worker: {
    name: 'brechas-argentina',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2026-12-10',
    domains: config.zona ? [sitio.dominio] : [],
    workersDev: config.workersDevTemporal === true,
    previewUrls: false,
    observability: { enabled: false },
    assets: { runWorkerFirst: ['/api/*', '/mcp', '/mcp/'] },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ id: config.baseDatos }),
      AVISOS: bindings.kv({ id: config.namespace }),
      TURNSTILE: bindings.secret(),
    },
    exports: { Limite: exports.durableObject({ storage: 'sqlite' }) },
  },
})

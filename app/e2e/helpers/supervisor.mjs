// Supervisor efêmero: spawna o servidor desanexado e sai, deixando-o
// órfão (como um serviço externo). Imprime o PID na primeira linha.
import { spawn } from 'node:child_process'

const [entry, port, dataDir] = process.argv.slice(2)
const child = spawn(process.execPath, [entry], {
  env: { ...process.env, NODE_ENV: 'production', HOST: '127.0.0.1', PORT: String(port), DATA_DIR: dataDir },
  stdio: 'ignore',
  detached: true,
  windowsHide: true,
})
child.unref()
process.stdout.write(String(child.pid) + '\n')

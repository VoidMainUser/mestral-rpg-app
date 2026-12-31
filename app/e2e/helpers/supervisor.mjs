// Supervisor efêmero: spawna o servidor desanexado e sai, deixando-o
// órfão (como um serviço externo). Imprime o PID na primeira linha.
// Auth v2: NODE_ENV=e2e + mailer stub em memória (rota /api/test/mail-outbox)
// para o e2e ler o link com o token (interface-implementacao-backend §5).
import { spawn } from 'node:child_process'

const [entry, port, dataDir] = process.argv.slice(2)
const child = spawn(process.execPath, [entry], {
  env: {
    ...process.env,
    NODE_ENV: process.env.E2E_SERVER_ENV || 'e2e',
    HOST: '127.0.0.1',
    PORT: String(port),
    DATA_DIR: dataDir,
    MAIL_TRANSPORT: process.env.MAIL_TRANSPORT || 'memory',
    MAIL_FROM: process.env.MAIL_FROM || 'Mestral E2E <nao-responda@e2e.local>',
    MAIL_LINK_BASE: process.env.MAIL_LINK_BASE || `http://127.0.0.1:${port}`,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || 'e2e-stub-client.apps.googleusercontent.com',
    // O e2e faz muito mais chamadas de auth por minuto que um humano; o bucket
    // por IP (30/min, configurável) sobe só no harness. Os limites por rota
    // continuam valendo como em produção, exceto o login por ip+e-mail (5/min)
    // que sobe aqui para não colidir entre specs (FIX-S/SA-02).
    AUTH_RATE_LIMIT_PER_IP: process.env.AUTH_RATE_LIMIT_PER_IP || '100000',
    // FIX-S/SA-02: o login tem 5/min por ip+e-mail (fonte do flake 01-acesso
    // no e2e, que faz 5+ logins do mesmo gm em <60 s entre specs);
    // no harness sobe, em produção fica 5.
    AUTH_LOGIN_RATE_LIMIT_PER_KEY: process.env.AUTH_LOGIN_RATE_LIMIT_PER_KEY || '100000',
  },
  stdio: 'ignore',
  detached: true,
  windowsHide: true,
})
child.unref()
process.stdout.write(String(child.pid) + '\n')

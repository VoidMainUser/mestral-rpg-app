import { hash, verify } from '@node-rs/argon2'

const ARGON2_OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 }

// Política única de senha (ARQ-09/MEL-25): setup, convite e recuperação
// usam os mesmos limites (10–200). O login aceita qualquer tamanho até 200
// (só verifica o hash). Estende-se aqui para não repetir os números.
export const PASSWORD_MIN_LENGTH = 10
export const PASSWORD_MAX_LENGTH = 200

export async function hashPassword(password) {
  return hash(password, ARGON2_OPTIONS)
}

export async function verifyPassword(hashValue, password) {
  try {
    return await verify(hashValue, password)
  } catch {
    return false
  }
}

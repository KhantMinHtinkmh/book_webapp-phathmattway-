import { readFileSync } from 'node:fs'

function loadEnv(path = '.env') {
  const text = readFileSync(path, 'utf8')
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const separator = trimmed.indexOf('=')
    if (separator === -1) continue
    const name = trimmed.slice(0, separator).trim()
    const value = trimmed.slice(separator + 1).trim()
    if (name && process.env[name] === undefined) {
      process.env[name] = value
    }
  }
}

loadEnv()

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  console.error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required in .env')
  process.exit(1)
}

const healthResponse = await fetch(`${url}/auth/v1/health`, {
  headers: { apikey: key },
})

if (!healthResponse.ok) {
  console.error(`Auth API health check failed with status ${healthResponse.status}`)
  process.exit(1)
}

const health = await healthResponse.json()
const { supabase } = await import('../src/lib/supabase.js')
const { error } = await supabase.from('books').select('id').limit(1)

const missingTable = error?.code === 'PGRST205' || error?.code === '42P01'
if (error && !missingTable) {
  console.error(`Data API request failed: ${error.message}`)
  process.exit(1)
}

console.log(`Connected to ${url}`)
console.log(`Auth API: ok (${health.name} ${health.version})`)
console.log('Data API: ok')
console.log(missingTable ? 'public.books: not created yet' : 'public.books: present')

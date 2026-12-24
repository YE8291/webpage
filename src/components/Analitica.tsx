/** Beacon de Cloudflare Web Analytics (sin cookies). Sin token no se carga nada. */
export function Analitica({ token }: { token: string | null }) {
  if (!token) return null
  return (
    <script
      data-cf-beacon={JSON.stringify({ token })}
      defer
      src="https://static.cloudflareinsights.com/beacon.min.js"
    />
  )
}

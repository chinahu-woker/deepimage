import { Pool } from 'pg'
import { ApiError } from './store.js'

/** The database role can SELECT only a view of account IDs and active status.
 * No New API administrator credential or user content is available here. */
export class AccountStatus {
  private readonly pool: Pool
  private readonly prefix: string
  constructor(connectionString: string, newApiOrigin: string) {
    this.pool = new Pool({ connectionString, max: 2, connectionTimeoutMillis: 2000, query_timeout: 3000, statement_timeout: 3000 })
    this.pool.on('error', () => { /* Requests fail closed; never log connection strings. */ })
    this.prefix = `newapi:${new URL(newApiOrigin).origin}:`
  }
  async active(owner: string): Promise<boolean> {
    const id = owner.startsWith(this.prefix) ? owner.slice(this.prefix.length) : ''
    if (!/^[1-9][0-9]{0,15}$/.test(id)) return false
    try {
      const { rows } = await this.pool.query('SELECT active FROM public.relay_account_status WHERE id = $1', [id])
      return rows[0]?.active === true
    } catch { throw new ApiError('ACCOUNT_STATUS_UNAVAILABLE', 503) }
  }
  close() { return this.pool.end() }
}

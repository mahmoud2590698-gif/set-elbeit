import { DurableObject } from 'cloudflare:workers';

export class RegistryDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`CREATE TABLE IF NOT EXISTS caps (k TEXT PRIMARY KEY, n INTEGER NOT NULL)`);
      this.ctx.storage.sql.exec(`CREATE TABLE IF NOT EXISTS album_invites (invite TEXT PRIMARY KEY, owner TEXT NOT NULL)`);
    });
  }

  count(key) {
    const row = this.ctx.storage.sql.exec('SELECT n FROM caps WHERE k = ?', key).toArray()[0];
    return row ? row.n : 0;
  }

  setCount(key, n) {
    this.ctx.storage.sql.exec('INSERT INTO caps (k, n) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = excluded.n', key, n);
  }

  reserve(kind, max) {
    const n = this.count(kind);
    if (n >= max) return false;
    this.setCount(kind, n + 1);
    return true;
  }

  release(kind) {
    this.setCount(kind, Math.max(0, this.count(kind) - 1));
  }

  addBytes(delta, max) {
    const used = this.count('albumBytes');
    if (delta > 0 && used + delta > max) return false;
    this.setCount('albumBytes', Math.max(0, used + delta));
    return true;
  }

  mapInvite(invite, owner) {
    this.ctx.storage.sql.exec('INSERT OR REPLACE INTO album_invites (invite, owner) VALUES (?, ?)', invite, owner);
  }

  ownerForInvite(invite) {
    const row = this.ctx.storage.sql.exec('SELECT owner FROM album_invites WHERE invite = ?', invite).toArray()[0];
    return row ? row.owner : '';
  }

  unmapInvite(invite) {
    this.ctx.storage.sql.exec('DELETE FROM album_invites WHERE invite = ?', invite);
  }
}

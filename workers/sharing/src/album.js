import { DurableObject } from 'cloudflare:workers';
import jpeg from 'jpeg-js';
import { zipSync } from 'fflate';

const MB = 1024 * 1024;

export class AlbumDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, bytes BLOB NOT NULL)');
    });
  }

  async meta() {
    return (await this.ctx.storage.get('album')) || null;
  }

  async create(owner, invite) {
    const album = { owner, invite, until: Date.now() + 3600000, size: 0, closed: false };
    await this.ctx.storage.put('album', album);
    await this.ctx.storage.setAlarm(album.until);
    return album;
  }

  photos() {
    return this.ctx.storage.sql.exec('SELECT id, bytes FROM photos').toArray();
  }

  async upload(bytes) {
    const album = await this.meta();
    if (!album || album.closed || album.until <= Date.now()) return { status: 410 };
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    const id = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
    const existing = this.ctx.storage.sql.exec('SELECT id FROM photos WHERE id = ?', id).toArray();
    if (existing.length) return { status: 200, data: { duplicate: true } };
    const count = this.ctx.storage.sql.exec('SELECT COUNT(*) AS n FROM photos').one().n;
    if (count >= 60) return { status: 413 };
    let encoded;
    try {
      const img = jpeg.decode(bytes, { maxResolutionInMP: 3, maxMemoryUsageInMB: 96, tolerantDecoding: false });
      encoded = jpeg.encode({ width: img.width, height: img.height, data: img.data }, 85).data;
    } catch {
      return { status: 400 };
    }
    if (album.size + encoded.length > 24 * MB) return { status: 413 };
    const registry = this.env.REGISTRY.getByName('global');
    if (!(await registry.addBytes(encoded.length, 96 * MB))) return { status: 413 };
    this.ctx.storage.sql.exec('INSERT INTO photos (id, bytes) VALUES (?, ?)', id, encoded);
    album.size += encoded.length;
    await this.ctx.storage.put('album', album);
    return { status: 200, data: { ok: true } };
  }

  async ownerAction(op, photoId) {
    const album = await this.meta();
    if (!album || album.until <= Date.now()) return { status: 410 };
    if (op === 'erase') {
      await this.drop(album);
      return { status: 200, data: { ok: true } };
    }
    if (op === 'close') {
      album.closed = true;
      await this.ctx.storage.put('album', album);
      await this.env.REGISTRY.getByName('global').unmapInvite(album.invite);
    }
    if (op === 'remove') {
      const row = this.ctx.storage.sql.exec('SELECT bytes FROM photos WHERE id = ?', photoId).toArray()[0];
      if (!row) return { status: 404 };
      const length = row.bytes.byteLength ?? row.bytes.length;
      this.ctx.storage.sql.exec('DELETE FROM photos WHERE id = ?', photoId);
      album.size -= length;
      await this.ctx.storage.put('album', album);
      await this.env.REGISTRY.getByName('global').addBytes(-length, 96 * MB);
    }
    if (op === 'download') {
      const rows = this.photos();
      if (!rows.length) return { status: 404 };
      const files = {};
      rows.forEach((row, i) => { files['photo-' + (i + 1) + '.jpg'] = row.bytes instanceof Uint8Array ? row.bytes : new Uint8Array(row.bytes); });
      return { status: 200, zip: zipSync(files, { level: 0 }) };
    }
    if (op === 'photo') {
      const row = this.ctx.storage.sql.exec('SELECT bytes FROM photos WHERE id = ?', photoId).toArray()[0];
      if (!row) return { status: 404 };
      return { status: 200, jpeg: row.bytes instanceof Uint8Array ? row.bytes : new Uint8Array(row.bytes) };
    }
    if (!['list', 'close', 'remove'].includes(op)) return { status: 400 };
    const ids = this.ctx.storage.sql.exec('SELECT id FROM photos').toArray().map(row => row.id);
    return { status: 200, data: { until: album.until, invite: album.closed ? '' : album.invite, ids, size: album.size } };
  }

  async drop(album) {
    const registry = this.env.REGISTRY.getByName('global');
    await registry.addBytes(-album.size, 96 * MB);
    await registry.release('albums');
    if (!album.closed) await registry.unmapInvite(album.invite);
    await this.ctx.storage.deleteAll();
  }

  async alarm() {
    const album = await this.meta();
    if (album && album.until > Date.now()) {
      await this.ctx.storage.setAlarm(album.until);
      return;
    }
    if (album) await this.drop(album);
    else await this.ctx.storage.deleteAll();
  }
}

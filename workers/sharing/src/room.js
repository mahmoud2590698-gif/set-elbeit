import { DurableObject } from 'cloudflare:workers';
import { layouts, moderated, entry, clean, watchPlan, watchStatus, watchOk } from '../../../src/shell/plus/room-model.mjs';

const deny = (status = 400) => { throw Object.assign(new Error('Invalid request'), { status }); };

function token() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
}

export class RoomDO extends DurableObject {
  async load() {
    return (await this.ctx.storage.get('room')) || null;
  }

  async save(room) {
    await this.ctx.storage.put('room', room);
  }

  async create(id, name, code) {
    if (!Number.isInteger(id) || !Object.hasOwn(layouts, id)) deny();
    const key = token();
    const room = { id, until: Date.now() + 3600000, owner: key, users: { [key]: clean(name, 24) }, rows: [], seq: 0, watch: null, ok: {} };
    await this.save(room);
    await this.ctx.storage.setAlarm(room.until);
    return { code, key };
  }

  // Custom exception properties need not survive a Durable Object RPC boundary.
  async act(body) {
    try {
      return { status: 200, data: await this.applyAction(body) };
    } catch (error) {
      if (error.status) return { status: error.status };
      throw error;
    }
  }

  async applyAction(body) {
    const room = await this.load();
    const { action, id } = body;
    if (!room || room.id !== id || room.until <= Date.now()) deny(404);
    if (action === 'join') {
      const users = Object.values(room.users);
      if (users.length >= 12) deny(429);
      const name = clean(body.name, 24);
      if (users.includes(name)) deny(409);
      const key = token();
      room.users[key] = name;
      await this.save(room);
      return { code: body.code, key };
    }
    if (typeof body.key !== 'string' || !Object.hasOwn(room.users, body.key)) deny(403);
    const host = body.key === room.owner;
    if (action === 'leave') {
      if (host) {
        await this.ctx.storage.deleteAlarm();
        await this.ctx.storage.deleteAll();
        await this.env.REGISTRY.getByName('global').release('rooms');
      } else {
        delete room.users[body.key];
        room.rows = room.rows.filter(row => row.owner !== body.key || !row.pending);
        await this.save(room);
      }
      return { closed: true };
    }
    if (action === 'put') {
      const fields = entry(id, body.subject, body.detail);
      const prev = room.rows.find(row => row.no === body.no);
      if (body.no !== undefined) {
        if (!prev || prev.rev !== body.rev) deny(409);
        if (!host && prev.owner !== body.key && id !== 584) deny(403);
      } else if (room.rows.length >= 100) deny(429);
      const row = { ...fields, no: prev?.no ?? ++room.seq, rev: (prev?.rev || 0) + 1, owner: body.key, author: room.users[body.key], pending: !host && moderated.includes(id) };
      if (prev) room.rows[room.rows.indexOf(prev)] = row; else room.rows.push(row);
      if (watchOk[id] && fields.detail === watchOk[id]) room.ok[row.author] = Date.now();
    } else if (action === 'watch') {
      if (!watchOk[id] || !host) deny(403);
      const plan = watchPlan(body.person, body.deadline);
      if (!Object.values(room.users).includes(plan.person)) deny();
      room.watch = plan;
    } else if (action === 'remove' || action === 'approve') {
      const row = room.rows.find(item => item.no === body.no);
      if (!row || row.rev !== body.rev) deny(409);
      if (action === 'approve') { if (!host) deny(403); row.pending = false; row.rev++; }
      else { if (!host && row.owner !== body.key) deny(403); room.rows = room.rows.filter(item => item !== row); }
    } else if (action !== 'read') deny();
    if (action !== 'read') await this.save(room);
    return {
      host,
      until: room.until,
      people: Object.keys(room.users).length,
      watch: watchOk[id] ? watchStatus(room.watch, room.watch ? room.ok[room.watch.person] : 0, Date.now()) : null,
      rows: room.rows.filter(row => host || !row.pending || row.owner === body.key).map(({ owner, ...row }) => ({ ...row, mine: owner === body.key })),
    };
  }

  async alarm() {
    const room = await this.load();
    if (!room) return;
    if (room.until > Date.now()) {
      await this.ctx.storage.setAlarm(room.until);
      return;
    }
    await this.ctx.storage.deleteAll();
    await this.env.REGISTRY.getByName('global').release('rooms');
  }
}

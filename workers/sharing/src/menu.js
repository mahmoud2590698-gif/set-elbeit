import { DurableObject } from 'cloudflare:workers';

export class MenuDO extends DurableObject {
  async create(owner, count, until) {
    const box = { owner, count, until, items: null };
    await this.ctx.storage.put('box', box);
    await this.ctx.storage.setAlarm(until);
    return { owner, invite: this.ctx.id.name };
  }

  async act(body) {
    const box = await this.ctx.storage.get('box');
    if (!box || box.until <= Date.now()) return { status: 410 };
    if (body.op === 'submit') {
      if (box.items) return { status: 409 };
      const items = body.items;
      if (!Array.isArray(items) || items.length !== box.count || !items.some(Boolean) || items.some(q => !Number.isInteger(q) || q < 0 || q > 1000)) return { status: 400 };
      box.items = items;
      await this.ctx.storage.put('box', box);
      return { status: 200, data: {} };
    }
    if (body.op !== 'read' || body.owner !== box.owner) return { status: 403 };
    return { status: 200, data: { items: box.items || null } };
  }

  async alarm() {
    const box = await this.ctx.storage.get('box');
    if (box && box.until > Date.now()) {
      await this.ctx.storage.setAlarm(box.until);
      return;
    }
    await this.ctx.storage.deleteAll();
    await this.env.REGISTRY.getByName('global').release('menus');
  }
}

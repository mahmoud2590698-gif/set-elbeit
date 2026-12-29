import { DurableObject } from 'cloudflare:workers';

export class LimitDO extends DurableObject {
  async hit(max, windowMs) {
    const now = Date.now();
    const current = (await this.ctx.storage.get('limit')) || { n: 0, until: 0 };
    const slot = !current.until || current.until <= now ? { n: 0, until: now + windowMs } : current;
    slot.n += 1;
    await this.ctx.storage.put('limit', slot);
    if (slot.n === 1) await this.ctx.storage.setAlarm(slot.until);
    return slot.n <= max;
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}

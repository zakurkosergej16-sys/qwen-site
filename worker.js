const SITE = 'https://qwen-site.zakurkosergej16.workers.dev';
const REF = 'https://app.provod.ai/register?ref=Y7NZZ2KQ';
const ADM = '@glock_mef';

async function send(env, id, text) {
  await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: id, text: text })
  });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/webhook/set') {
      const r = await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/setWebhook?url=' + encodeURIComponent(url.origin + '/webhook'));
      return new Response(await r.text());
    }
    if (url.pathname === '/webhook' && req.method === 'POST') {
      const upd = await req.json();
      const m = upd.message;
      if (!m || !m.text) return new Response('ok');
      const id = m.chat.id;
      const t = m.text.trim().toLowerCase();
      if (t === '/start' || t === 'start') {
        await send(env, id, 'Qwen Promo Bot. Коды (1 раз): riripyp - бонус; zatypko - скидка 50%; belopyz - 3 дня. Сайт: ' + SITE);
      } else if (t === 'riripyp' || t === 'zatypko' || t === 'belopyz') {
        const key = 'p:' + t + ':' + id;
        if (env.PROMO_KV && await env.PROMO_KV.get(key)) {
          await send(env, id, 'Уже использован: ' + t);
          return new Response('ok');
        }
        if (env.PROMO_KV) await env.PROMO_KV.put(key, '1');
        if (t === 'riripyp') await send(env, id, 'Промокод riripyp принят! Регистрация: ' + REF);
        if (t === 'zatypko') await send(env, id, 'Промокод zatypko принят - скидка 50%! Оплата: ' + REF + ' , админ: ' + ADM);
        if (t === 'belopyz') await send(env, id, 'Промокод belopyz принят - 3 дня бесплатно! Сайт: ' + SITE + ' , админ: ' + ADM);
      } else {
        await send(env, id, 'Не найден. Попробуйте: riripyp, zatypko, belopyz');
      }
      return new Response('ok');
    }
    return env.ASSETS.fetch(req);
  }
};

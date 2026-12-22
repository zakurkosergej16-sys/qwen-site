const S = 'https://qwen-site.zakurkosergej16.workers.dev';
const R = 'https://app.provod.ai/register?ref=Y7NZZ2KQ';
const A = '@glock_mef';

async function send(env, id, text) {
  await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/sendMessage', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({chat_id: id, text: text})
  });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/webhook/set') {
      const r = await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/setWebhook?url=' + encodeURIComponent(u.origin + '/webhook'));
      return new Response(await r.text());
    }
    if (u.pathname === '/webhook' && req.method === 'POST') {
      const d = await req.json();
      const m = d.message;
      if (!m || !m.text) return new Response('ok');
      const id = m.chat.id;
      const t = m.text.trim().toLowerCase();
      if (t === '/start' || t === 'start') {
        await send(env, id, 'Коды (1 раз): riripyp, zatypko, belopyz. Сайт: ' + S);
      } else if (t === 'riripyp' || t === 'zatypko' || t === 'belopyz') {
        const k = 'p:' + t + ':' + id;
        if (env.PROMO_KV) {
          const old = await env.PROMO_KV.get(k);
          if (old) {
            await send(env, id, 'Уже использован: ' + t);
            return new Response('ok');
          }
          await env.PROMO_KV.put(k, '1');
        }
        if (t === 'riripyp') await send(env, id, 'Принят riripyp. Регистрация: ' + R);
        if (t === 'zatypko') await send(env, id, 'Принят zatypko (скидка 50%). Оплата: ' + R + ' Админ: ' + A);
        if (t === 'belopyz') await send(env, id, 'Принят belopyz (3 дня). Сайт: ' + S + ' Админ: ' + A);
      } else {
        await send(env, id, 'Не найден. Коды: riripyp, zatypko, belopyz');
      }
      return new Response('ok');
    }
    if (env.ASSETS) return env.ASSETS.fetch(req);
    return new Response('OK');
  }
};

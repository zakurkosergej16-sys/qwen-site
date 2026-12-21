const SITE_LINK = 'https://qwen-site.zakurkosergej16.workers.dev';
const REF_LINK = 'https://app.provod.ai/register?ref=Y7NZZ2KQ';
const ADMIN_USERNAME = '@glock_mef';

async function sendMessage(env, chatId, text) {
  await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true
    })
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/webhook/set') {
      if (!env.BOT_TOKEN) return new Response('Ошибка: не задан BOT_TOKEN', { status: 500 });
      const res = await fetch(
        `https://api.telegram.org/bot${env.BOT_TOKEN}/setWebhook?url=${encodeURIComponent(url.origin + '/webhook')}`
      );
      return new Response(await res.text(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }

    if (url.pathname === '/webhook' && request.method === 'POST') {
      if (!env.BOT_TOKEN) return new Response('No token', { status: 500 });
      try {
        const update = await request.json();
        const msg = update.message;
        if (!msg || !msg.text) return new Response('ok');

        const chatId = msg.chat.id;
        const text = msg.text.trim().toLowerCase();

        if (text === '/start' || text === 'start') {
          await sendMessage(env, chatId,
            `👋 <b>Qwen Promo Bot</b>\n\nОтправьте промокод (каждый код можно активировать только 1 раз):\n` +
            `• <code>riripyp</code> — бонус для новых пользователей\n` +
            `• <code>zatypko</code> — скидка 50%\n` +
            `• <code>belopyz</code> — 3 дня бесплатно\n\n` +
            `🌐 Сайт: ${SITE_LINK}`
          );
        } else if (text === 'riripyp' || text === 'zatypko' || text === 'belopyz') {

          if (env.PROMO_KV) {
            const key = `promo:${text}:${chatId}`;
            const used = await env.PROMO_KV.get(key);
            if (used) {
              await sendMessage(env, chatId,
                `⚠️ Вы уже активировали промокод <code>${text}</code>. Повторно его использовать нельзя.`
              );
              return new Response('ok');
            }
            await env.PROMO_KV.put(key, '1', { expirationTtl: 31536000 });
          }

          if (text === 'riripyp') {
            await sendMessage(env, chatId,
              `✅ <b>Промокод riripyp принят!</b>\n\n` +
              `Бонус начисляется новым пользователям при регистрации и пополнении.\n` +
              `Регистрация: ${REF_LINK}`
            );
          } else if (text === 'zatypko') {
            await sendMessage(env, chatId,
              `✅ <b>Промокод zatypko принят — скидка 50%!</b>\n\n` +
              `Оформление: ${REF_LINK}\n` +
              `После оплаты напишите администратору ${ADMIN_USERNAME} для компенсации 50%.`
            );
            if (env.ADMIN_CHAT_ID) {
              await sendMessage(env, env.ADMIN_CHAT_ID,
                `🔔 Пользователь ${msg.from.first_name || ''} (id: ${chatId}) активировал <b>zatypko</b> (скидка 50%).`
              );
            }
          } else if (text === 'belopyz') {
            await sendMessage(env, chatId,
              `✅ <b>Промокод belopyz принят — 3 дня бесплатно!</b>\n\n` +
              `Откройте сайт: ${SITE_LINK}\n` +
              `Для активации напишите администратору ${ADMIN_USERNAME}.`
            );
            if (env.ADMIN_CHAT_ID) {
              await sendMessage(env, env.ADMIN_CHAT_ID,
                `🔔 Пользователь ${msg.from.first_name || ''} (id: ${chatId}) активировал <b>belopyz</b> (3 дня бесплатно).`
              );
            }
          }
        } else {
          await sendMessage(env, chatId,
            `❌ Код <code>${msg.text}</code> не найден.\nПопробуйте: <code>riripyp</code>, <code>zatypko</code>, <code>belopyz</code>.`
          );
        }

        return new Response('ok');
      } catch (e) {
        return new Response('error: ' + e.message, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};

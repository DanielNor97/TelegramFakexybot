require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const { obtenerDatosFalsos, PAISES } = require("./fakexy");
const { formatearMensaje } = require("./formatter");

const TOKEN = process.env.TELEGRAM_TOKEN;
if (!TOKEN) throw new Error("❌ Falta TELEGRAM_TOKEN en el .env");

const bot = new TelegramBot(TOKEN, { polling: true });

console.log("🤖 Bot iniciado...");

// ─── /start ────────────────────────────────────────────────────────────────
bot.onText(/\/start/, (msg) => {
  const nombre = msg.from.first_name || "amigo";
  bot.sendMessage(
    msg.chat.id,
    `👋 Hola *${nombre}*\\!\n\n` +
    `Soy un bot generador de datos falsos de [fakexy\\.com](https://fakexy.com)\\.\n\n` +
    `📋 *Comandos disponibles:*\n` +
    `/random \\— Genera un perfil falso de un país al azar\n` +
    `/paises \\— Ver lista de países disponibles\n` +
    `/ayuda \\— Mostrar esta ayuda`,
    { parse_mode: "MarkdownV2", disable_web_page_preview: true }
  );
});

// ─── /ayuda ────────────────────────────────────────────────────────────────
bot.onText(/\/ayuda/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    "📖 *Ayuda*\n\n" +
    "Este bot obtiene datos falsos de fakexy\\.com en tiempo real\\.\n\n" +
    "🔹 `/random` — Perfil aleatorio de cualquier país\n" +
    "🔹 `/paises` — Lista de países disponibles\n\n" +
    "_Los datos son ficticios y solo para fines de prueba\\._",
    { parse_mode: "MarkdownV2" }
  );
});

// ─── /paises ───────────────────────────────────────────────────────────────
bot.onText(/\/paises/, (msg) => {
  const lista = PAISES.map((p) => `• ${p.nombre}`).join("\n");
  bot.sendMessage(
    msg.chat.id,
    `🌍 *Países disponibles:*\n\n${lista}\n\n_Usa /random para obtener uno al azar\\._`,
    { parse_mode: "MarkdownV2" }
  );
});

// ─── /random ───────────────────────────────────────────────────────────────
bot.onText(/\/random/, async (msg) => {
  const chatId = msg.chat.id;

  // Mensaje de "cargando"
  const mensajeCargando = await bot.sendMessage(chatId, "⏳ Obteniendo datos de fakexy.com...");

  try {
    const datos = await obtenerDatosFalsos();
    const texto = formatearMensaje(datos);

    // Borra el mensaje de carga y envía el resultado
    await bot.deleteMessage(chatId, mensajeCargando.message_id);
    await bot.sendMessage(chatId, texto, {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [[
          { text: "🔄 Generar otro", callback_data: "random" },
          { text: "🌍 Ver países", callback_data: "paises" },
        ]],
      },
    });
  } catch (error) {
    console.error("Error al obtener datos:", error.message);
    await bot.deleteMessage(chatId, mensajeCargando.message_id);
    await bot.sendMessage(
      chatId,
      "❌ No se pudieron obtener datos de fakexy.com.\n\n" +
      "El sitio puede estar bloqueando la solicitud. Intenta en un momento.",
      {
        reply_markup: {
          inline_keyboard: [[{ text: "🔄 Reintentar", callback_data: "random" }]],
        },
      }
    );
  }
});

// ─── Botones inline ────────────────────────────────────────────────────────
bot.on("callback_query", async (query) => {
  const chatId = query.message.chat.id;

  await bot.answerCallbackQuery(query.id); // Quita el "cargando" del botón

  if (query.data === "random") {
    const mensajeCargando = await bot.sendMessage(chatId, "⏳ Obteniendo datos de fakexy.com...");
    try {
      const datos = await obtenerDatosFalsos();
      const texto = formatearMensaje(datos);
      await bot.deleteMessage(chatId, mensajeCargando.message_id);
      await bot.sendMessage(chatId, texto, {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[
            { text: "🔄 Generar otro", callback_data: "random" },
            { text: "🌍 Ver países", callback_data: "paises" },
          ]],
        },
      });
    } catch (err) {
      await bot.deleteMessage(chatId, mensajeCargando.message_id);
      await bot.sendMessage(chatId, "❌ Error al obtener datos. Intenta de nuevo.");
    }
  }

  if (query.data === "paises") {
    const lista = PAISES.map((p) => `• ${p.nombre}`).join("\n");
    await bot.sendMessage(chatId, `🌍 *Países disponibles:*\n\n${lista}`, {
      parse_mode: "Markdown",
    });
  }
});

// ─── Mensajes no reconocidos ───────────────────────────────────────────────
bot.on("message", (msg) => {
  if (msg.text && !msg.text.startsWith("/")) {
    bot.sendMessage(
      msg.chat.id,
      "🤖 No entendí ese mensaje. Usa /random para generar datos o /ayuda para ver los comandos."
    );
  }
});

// ─── Manejo de errores de polling ─────────────────────────────────────────
bot.on("polling_error", (err) => {
  console.error("❌ Polling error:", err.message);
});

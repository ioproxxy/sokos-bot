const axios = require("axios");
const { Telegraf } = require("telegraf");
require("dotenv").config();

const bot = new Telegraf(process.env.TELEGRAM_TOKEN);
const API = process.env.API_BASE || "https://sokos.co.ke/api";

// ======================
// START COMMAND here
// ======================
bot.start((ctx) => {
  ctx.reply(
    "🛍 Welcome to Sokos Kenya\n\n" +
    "Available commands:\n" +
    "/list - View all listings\n" +
    "/search <keyword> - Search products\n" +
    "/info <id> - Product details\n" +
    "/help - Show help menu"
  );
});

// ======================
// HELP
// ======================
bot.command("help", (ctx) => {
  ctx.reply(
    "🛍 Sokos Bot Help\n\n" +
    "/list - View listings\n" +
    "/search <keyword> - Search products\n" +
    "/info <id> - View product details\n"
  );
});

// ======================
// LISTINGS (MAIN FEATURE)
// ======================
bot.command("list", async (ctx) => {
  try {
    const res = await axios.get(`${API}/listings`);
    const items = res.data.filter(p => p.status === "active");

    if (!items.length) {
      return ctx.reply("No listings available.");
    }

    let msg = "🛍 Sokos Listings:\n\n";

    items.slice(0, 10).forEach((item, i) => {
      msg +=
        `${i + 1}. ${item.title}\n` +
        `💰 KES ${item.price}\n` +
        `🏷 ${item.category}\n` +
        `📍 Vendor: ${item.vendorName}\n\n`;
    });

    ctx.reply(msg);
  } catch (err) {
    console.error(err.message);
    ctx.reply("❌ Failed to load listings.");
  }
});

// ======================
// SEARCH (LOCAL FILTERING)
// ======================
bot.command("search", async (ctx) => {
  const query = ctx.message.text.split(" ").slice(1).join(" ").toLowerCase();

  if (!query) {
    return ctx.reply("Usage: /search iphone");
  }

  try {
    const res = await axios.get(`${API}/listings`);
    const items = res.data;

    const filtered = items.filter((p) =>
      p.title.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
    );

    if (!filtered.length) {
      return ctx.reply("❌ No results found.");
    }

    let msg = "🔍 Search Results:\n\n";

    filtered.slice(0, 5).forEach((item, i) => {
      msg +=
        `${i + 1}. ${item.title}\n` +
        `💰 KES ${item.price}\n` +
        `🏷 ${item.category}\n\n`;
    });

    ctx.reply(msg);
  } catch (err) {
    console.error(err.message);
    ctx.reply("❌ Search failed.");
  }
});

// ======================
// INFO (PRODUCT DETAILS)
// ======================
bot.command("info", async (ctx) => {
  const id = ctx.message.text.split(" ").slice(1).join(" ");

  if (!id) {
    return ctx.reply("Usage: /info lst_iphone13");
  }

  try {
    const res = await axios.get(`${API}/listings`);
    const item = res.data.find((p) => p.id === id);

    if (!item) {
      return ctx.reply("❌ Product not found.");
    }

    ctx.reply(
      `🛍 Product Details\n\n` +
      `Title: ${item.title}\n` +
      `Price: KES ${item.price}\n` +
      `Category: ${item.category}\n` +
      `Condition: ${item.condition}\n` +
      `Vendor: ${item.vendorName}\n\n` +
      `Description:\n${item.description}`
    );
  } catch (err) {
    console.error(err.message);
    ctx.reply("❌ Failed to fetch product.");
  }
});

// ======================
// SAFE FALLBACK (IMPORTANT)
// ======================
bot.on("text", (ctx) => {
  if (ctx.message.text.startsWith("/")) return;
  ctx.reply("Type /help to see available commands 🛍");
});

// ======================
// START BOT
// ======================
bot.launch();

console.log("🤖 Sokos Telegram Bot is running...");

require('dotenv').config();
const { Telegraf } = require('telegraf');
const axios = require('axios');

const bot = new Telegraf(process.env.BOT_TOKEN);
const API = process.env.API_BASE;

// Start command
bot.start((ctx) => {
  ctx.reply(
    "Welcome to Sokos Kenya 🛍\n\nType /search <item> to find products."
  );
});

// Search products
bot.command('search', async (ctx) => {
  const query = ctx.message.text.split(' ').slice(1).join(' ');

  if (!query) {
    return ctx.reply("Usage: /search rice Nairobi");
  }

  try {
    const res = await axios.get(`${API}/search?q=${query}`);
    const items = res.data;

    if (!items.length) {
      return ctx.reply("No products found.");
    }

    let message = "🛍 Results:\n\n";

    items.slice(0, 5).forEach((item, i) => {
      message += `${i + 1}. ${item.name} - KES ${item.price}\n`;
    });

    ctx.reply(message);
  } catch (err) {
    console.error(err);
    ctx.reply("Error fetching products. Please try again later.");
  }
});

// Help command
bot.command('help', (ctx) => {
  ctx.reply(
    "Welcome to Sokos Kenya 🛍\n\n" +
    "Type /search <item> to find products.\n" +
    "Type /start to get started."
  );
});

// Error handling for all other commands
bot.on('message', async (ctx) => {
  ctx.reply("Invalid command. Type /help for more information.");
});

bot.launch();
console.log("Sokos bot running...");

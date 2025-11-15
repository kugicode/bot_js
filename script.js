import { GoogleGenerativeAI } from '@google/generative-ai';
import { Client, GatewayIntentBits } from 'discord.js';

// NEW: ES Module syntax (the fix!)
import 'dotenv/config';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Gemini API setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

//Chat memory with blank personality prompt
let chat = model.startChat({
  history: [
    {
      role: 'user',
      parts: [{
        text: ``
      }]
    }
  ]
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  // NEW CHECK HERE! 
  // This checks if the message mentions the bot's user ID.
  if (!message.mentions.has(client.user.id)) return;
  
  // --- Your existing code starts here ---

  // 🔄 Command to reset character/personality
  if (message.content.includes('!reset')) { // Using .includes() is safer than === if you @ the bot too!
    chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{
           text: ``
          }]
        }
      ]
    });
    return message.reply(' Memory reset. Ready for your next personality!');
  }

  try {
    await message.channel.sendTyping();
    
    // so Gemini doesn't get confused by the Discord format like "<@1234567890> What's up?"
    const cleanedContent = message.content.replace(/<@!?\d+>/g, '').trim(); 
    
    const result = await chat.sendMessage(cleanedContent || "Hello!"); // Use cleaned text
    const response = await result.response;
    const text = response.text();
    message.reply(text);
  } catch (error) {
    console.error('Something went wrong:', error);
    message.reply("Somethings wrong...");
  }
});

client.once('ready', () => {
  console.log(`✅ Bot is online as ${client.user.tag}!`);
});

client.login(process.env.DISCORD_TOKEN);
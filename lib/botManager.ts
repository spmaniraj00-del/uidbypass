import { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import dbConnect from './db';
import Uid from '@/models/Uid';
import User from '@/models/User';

declare global {
  var botClients: Map<string, Client>;
  var botLogs: Map<string, string[]>;
}

if (!global.botClients) {
  global.botClients = new Map<string, Client>();
}

if (!global.botLogs) {
  global.botLogs = new Map<string, string[]>();
}

function addLog(userId: string, message: string) {
  if (!global.botLogs.has(userId)) {
    global.botLogs.set(userId, []);
  }
  const logs = global.botLogs.get(userId)!;
  const timestamp = new Date().toLocaleTimeString();
  logs.push(`[${timestamp}] ${message}`);
  if (logs.length > 50) logs.shift(); // Keep last 50 logs
}

export async function startBot(userId: string, token: string, clientId: string, guildId: string, username: string) {
  if (global.botClients.has(userId)) {
    const existingClient = global.botClients.get(userId);
    existingClient?.destroy();
    global.botClients.delete(userId);
  }

  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
  });

  client.on('ready', () => {
    addLog(userId, `🚀 System Online: Bot for ${username} is now connected.`);
    console.log(`Bot for ${username} is online!`);
  });

  // Register commands
  const commands = [
    new SlashCommandBuilder()
      .setName('add')
      .setDescription('Add a new UID')
      .addStringOption(opt => opt.setName('uid').setDescription('The UID to add').setRequired(true))
      .addStringOption(opt => opt.setName('name').setDescription('Name for the UID').setRequired(true))
      .addIntegerOption(opt => opt.setName('days').setDescription('Expiry in days').setRequired(false)),

    new SlashCommandBuilder()
      .setName('remove')
      .setDescription('Remove a UID')
      .addStringOption(opt => opt.setName('uid').setDescription('The UID to remove').setRequired(true)),

    new SlashCommandBuilder()
      .setName('replace')
      .setDescription('Replace an old UID with a new one')
      .addStringOption(opt => opt.setName('old_uid').setDescription('The UID to replace').setRequired(true))
      .addStringOption(opt => opt.setName('new_uid').setDescription('The new UID').setRequired(true)),

    new SlashCommandBuilder()
      .setName('status')
      .setDescription('Check status of a UID')
      .addStringOption(opt => opt.setName('uid').setDescription('The UID to check').setRequired(true)),

    new SlashCommandBuilder()
      .setName('list')
      .setDescription('List all your active UIDs'),

    new SlashCommandBuilder()
      .setName('stats')
      .setDescription('Show your bot usage statistics'),

    new SlashCommandBuilder()
      .setName('help')
      .setDescription('Display available commands and usage'),
  ].map(command => command.toJSON());

  const rest = new REST({ version: '10' }).setToken(token);

  try {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
    console.log(`Successfully registered slash commands for ${username}`);
  } catch (error) {
    console.error(`Error registering commands for ${username}:`, error);
    throw error;
  }

  client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const { commandName, options } = interaction;

    await dbConnect();

    try {
      if (commandName === 'add') {
        const uidVal = options.getString('uid', true);
        const nameVal = options.getString('name', true);
        const days = options.getInteger('days') || 30;

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + days);

        const exists = await Uid.findOne({ identifier: uidVal });
        if (exists) {
          return interaction.reply({ content: `❌ Error: UID \`${uidVal}\` already exists.`, ephemeral: true });
        }

        await Uid.create({
          identifier: uidVal,
          name: nameVal,
          creator: username,
          expiresAt,
          status: 'active'
        });

        const embed = new EmbedBuilder()
          .setTitle('🚀 Registration Successful')
          .setDescription('UID submission has been authorized by central server.')
          .setColor('#00ff88')
          .addFields(
            { name: '┃ Target UID', value: `\`${uidVal}\``, inline: true },
            { name: '┃ Name', value: `\`${nameVal}\``, inline: true },
            { name: '┃ Plan Duration', value: `⏳ ${days} Days`, inline: false },
            { name: '┃ Authorized By', value: `\`@${username}\``, inline: true }
          )
          .setFooter({ text: 'UID BYPASS • Today' })
          .setTimestamp();

        addLog(userId, `➕ UID Added: ${uidVal} for ${nameVal} (${days} days)`);
        await interaction.reply({ embeds: [embed], ephemeral: false });
      }

      if (commandName === 'remove') {
        const uidVal = options.getString('uid', true);
        const result = await Uid.findOneAndDelete({ identifier: uidVal, creator: username });

        if (result) {
          const embed = new EmbedBuilder()
            .setTitle('🗑️ Decommission Successful')
            .setDescription('UID has been permanently purged from the database.')
            .setColor('#ff1744')
            .addFields(
              { name: '┃ Target UID', value: `\`${uidVal}\``, inline: true },
              { name: '┃ Action By', value: `\`@${username}\``, inline: true }
            )
            .setFooter({ text: 'UID BYPASS • Today' })
            .setTimestamp();

          addLog(userId, `🗑️ UID Removed: ${uidVal}`);
          await interaction.reply({ embeds: [embed], ephemeral: false });
        } else {
          await interaction.reply({ content: `❌ Error: UID \`${uidVal}\` not found or not owned by you.`, ephemeral: true });
        }
      }

      if (commandName === 'replace') {
        const oldUid = options.getString('old_uid', true);
        const newUid = options.getString('new_uid', true);

        const oldExists = await Uid.findOne({ identifier: oldUid, creator: username });
        if (!oldExists) {
          return interaction.reply({ content: `❌ Error: Old UID \`${oldUid}\` not found or not owned by you.`, ephemeral: true });
        }

        const newExists = await Uid.findOne({ identifier: newUid });
        if (newExists) {
          return interaction.reply({ content: `❌ Error: New UID \`${newUid}\` is already in use.`, ephemeral: true });
        }

        oldExists.identifier = newUid;
        await oldExists.save();

        const embed = new EmbedBuilder()
          .setTitle('🔄 Migration Successful')
          .setDescription('UID identifier has been updated in the central registry.')
          .setColor('#00e5ff')
          .addFields(
            { name: '┃ Previous UID', value: `\`${oldUid}\``, inline: true },
            { name: '┃ New UID', value: `\`${newUid}\``, inline: true },
            { name: '┃ Authorized By', value: `\`@${username}\``, inline: false }
          )
          .setFooter({ text: 'UID BYPASS • Today' })
          .setTimestamp();

        addLog(userId, `🔄 UID Replaced: ${oldUid} ➔ ${newUid}`);
        await interaction.reply({ embeds: [embed], ephemeral: false });
      }

      if (commandName === 'status') {
        const uidVal = options.getString('uid', true);
        const data = await Uid.findOne({ identifier: uidVal, creator: username });

        if (data) {
          const exp = new Date(data.expiresAt).toLocaleDateString();
          addLog(userId, `🔍 Status check: ${uidVal} (${data.status})`);

          const embed = new EmbedBuilder()
            .setTitle('📊 UID Intelligence Report')
            .setColor(data.status === 'active' ? '#00ff88' : '#ffab00')
            .addFields(
              { name: '┃ UID ID', value: `\`${data.identifier}\``, inline: true },
              { name: '┃ Name', value: data.name, inline: true },
              { name: '┃ Status', value: data.status.toUpperCase(), inline: true },
              { name: '┃ Expires', value: `📅 ${exp}`, inline: false }
            )
            .setFooter({ text: 'UID BYPASS • Intelligence Wing' })
            .setTimestamp();

          await interaction.reply({ embeds: [embed], ephemeral: false });
        } else {
          await interaction.reply({ content: `❌ Error: UID \`${uidVal}\` not found in your records.`, ephemeral: true });
        }
      }

      if (commandName === 'list') {
        const uids = await Uid.find({ creator: username });
        addLog(userId, `📋 List requested: found ${uids.length} UIDs`);
        if (uids.length === 0) {
          return interaction.reply({ content: `📭 You don't have any UIDs registered yet.`, ephemeral: true });
        }

        const embed = new EmbedBuilder()
          .setTitle('📋 Database Manifest')
          .setDescription(`Total registered assets: **${uids.length}**`)
          .setColor('#6200ea')
          .setFooter({ text: 'UID BYPASS • Storage Cluster' })
          .setTimestamp();

        const listContent = uids.map(u => `• \`${u.identifier}\` - ${u.name} [${u.status.toUpperCase()}]`).join('\n');
        embed.setDescription(`Total registered assets: **${uids.length}**\n\n${listContent.slice(0, 2000)}`);

        await interaction.reply({ embeds: [embed], ephemeral: false });
      }

      if (commandName === 'stats') {
        const uids = await Uid.find({ creator: username });
        const active = uids.filter(u => u.status === 'active').length;
        addLog(userId, `📈 Stats requested`);

        const embed = new EmbedBuilder()
          .setTitle('📈 Operational Metrics')
          .setColor('#03a9f4')
          .addFields(
            { name: '┃ Total UIDs', value: `\`${uids.length}\``, inline: true },
            { name: '┃ Active Assets', value: `\`${active}\``, inline: true },
            { name: '┃ Revoked/Expired', value: `\`${uids.length - active}\``, inline: true },
            { name: '┃ System Status', value: '🟢 OPERATIONAL', inline: false }
          )
          .setFooter({ text: 'UID BYPASS • Analytics Engine' })
          .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: false });
      }

      if (commandName === 'help') {
        addLog(userId, `❓ Help menu opened`);
        const helpMsg = `🛡️ **Bot Control Commands**\n\n` +
          `\`/add [uid] [name] [days]\` - Register a new UID\n` +
          `\`/remove [uid]\` - Delete a UID\n` +
          `\`/replace [old] [new]\` - Update a UID identifier\n` +
          `\`/status [uid]\` - Get details of a UID\n` +
          `\`/list\` - View all your UIDs\n` +
          `\`/stats\` - Show account metrics\n` +
          `\`/help\` - Show this message`;
        await interaction.reply({ content: helpMsg, ephemeral: true });
      }
    } catch (err: any) {
      addLog(userId, `⚠️ Error: ${err.message}`);
      console.error(err);
      await interaction.reply({ content: `⚠️ System Error: ${err.message}`, ephemeral: true });
    }
  });

  await client.login(token);
  global.botClients.set(userId, client);
}

export function stopBot(userId: string) {
  if (global.botClients.has(userId)) {
    const client = global.botClients.get(userId);
    client?.destroy();
    global.botClients.delete(userId);
    return true;
  }
  return false;
}

export function getBotStatus(userId: string) {
  return global.botClients.has(userId) ? 'online' : 'offline';
}

export function getBotLogs(userId: string) {
  return global.botLogs.get(userId) || [];
}

export function clearBotLogs(userId: string) {
  global.botLogs.set(userId, []);
}

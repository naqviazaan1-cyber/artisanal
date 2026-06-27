const {
  Client, GatewayIntentBits, REST, Routes, PermissionFlagsBits,
  SlashCommandBuilder, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  StringSelectMenuBuilder, StringSelectMenuOptionBuilder
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ]
});

const TOKEN     = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID  = process.env.GUILD_ID;

// ─── BANNER URLS ─────────────────────────────────────────────────────────────
const B = {
  dashboard:    process.env.BANNER_DASHBOARD    || '',
  support:      process.env.BANNER_SUPPORT      || '',
  marketplace:  process.env.BANNER_MARKETPLACE  || '',
  services:     process.env.BANNER_SERVICES     || '',
  clients:      process.env.BANNER_CLIENTS      || '',
  partners:     process.env.BANNER_PARTNERS     || '',
  feedback:     process.env.BANNER_FEEDBACK     || '',
  movements:    process.env.BANNER_MOVEMENTS    || '',
  employeeInfo: process.env.BANNER_EMPLOYEE     || '',
  packages:     process.env.BANNER_PACKAGES     || '',
  portfolios:   process.env.BANNER_PORTFOLIOS   || '',
  footer:       process.env.BANNER_FOOTER       || '',
  footerIcon:   process.env.BANNER_FOOTER_ICON  || '',
};

const STUDIO  = 'Artisanal Studios';
const TAGLINE = 'Designs that scream confidence.';
const COLOR   = 0x3A3A3A;

// Mod action log channel ID (set in env or leave blank to skip logging)
const MOD_LOG_CHANNEL = process.env.MOD_LOG_CHANNEL || '';

// ─── SLASH COMMANDS ──────────────────────────────────────────────────────────
const commands = [
  // ── Studio commands ──
  new SlashCommandBuilder()
    .setName('dashboard')
    .setDescription('Display the Artisanal Studios dashboard'),
  new SlashCommandBuilder()
    .setName('partners')
    .setDescription('View partnership info and requirements'),
  new SlashCommandBuilder()
    .setName('services')
    .setDescription('Browse the services catalogue'),
  new SlashCommandBuilder()
    .setName('terms')
    .setDescription('View pricing and order policies'),
  new SlashCommandBuilder()
    .setName('portfolios')
    .setDescription('Browse designer portfolios'),
  new SlashCommandBuilder()
    .setName('packages')
    .setDescription('View available service packages'),
  new SlashCommandBuilder()
    .setName('feedback')
    .setDescription('Submit a review for a designer')
    .addUserOption(o => o.setName('designer').setDescription('Designer being reviewed').setRequired(true))
    .addUserOption(o => o.setName('client').setDescription('Client leaving feedback').setRequired(true))
    .addIntegerOption(o => o.setName('rating').setDescription('1–5 stars').setRequired(true).setMinValue(1).setMaxValue(5))
    .addStringOption(o => o.setName('product').setDescription('Product ordered (e.g. Logo, Banner)').setRequired(true))
    .addStringOption(o => o.setName('comments').setDescription('Your feedback').setRequired(true)),

  // ── Moderation commands ──
  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Permanently ban a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to ban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for the ban').setRequired(false))
    .addIntegerOption(o => o.setName('delete_days').setDescription('Days of messages to delete (0–7)').setMinValue(0).setMaxValue(7).setRequired(false)),

  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to kick').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for the kick').setRequired(false)),

  new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Temporarily mute a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to timeout').setRequired(true))
    .addIntegerOption(o => o.setName('minutes').setDescription('Duration in minutes (max 40320 = 28 days)').setRequired(true).setMinValue(1).setMaxValue(40320))
    .addStringOption(o => o.setName('reason').setDescription('Reason for the timeout').setRequired(false)),

  new SlashCommandBuilder()
    .setName('untimeout')
    .setDescription('Remove a timeout from a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to un-timeout').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for removal').setRequired(false)),

  new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Issue a formal warning to a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to warn').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for the warning').setRequired(true)),

  new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Bulk delete messages in this channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(o => o.setName('amount').setDescription('Number of messages to delete (1–100)').setRequired(true).setMinValue(1).setMaxValue(100))
    .addUserOption(o => o.setName('user').setDescription('Only delete messages from this user (optional)').setRequired(false)),

  new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Set slowmode on this channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addIntegerOption(o => o.setName('seconds').setDescription('Slowmode delay in seconds (0 to disable, max 21600)').setRequired(true).setMinValue(0).setMaxValue(21600)),

  new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Lock a channel so members cannot send messages')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addStringOption(o => o.setName('reason').setDescription('Reason for locking').setRequired(false)),

  new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Unlock a previously locked channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addStringOption(o => o.setName('reason').setDescription('Reason for unlocking').setRequired(false)),

  new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('View information about a server member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('Member to inspect').setRequired(true)),

  new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Post a formatted announcement embed')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(o => o.setName('title').setDescription('Announcement title').setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('Announcement body').setRequired(true))
    .addStringOption(o => o.setName('ping').setDescription('Role or @everyone to ping (optional)').setRequired(false)),

].map(c => c.toJSON());

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const stars  = n => '⭐'.repeat(n) + '✩'.repeat(5 - n);
const footer = () => ({ text: `${STUDIO} • ${TAGLINE}`, iconURL: B.footerIcon || undefined });
const modFooter = (mod) => ({ text: `Action by ${mod.tag}`, iconURL: mod.displayAvatarURL() });
const ts     = () => `<t:${Math.floor(Date.now() / 1000)}:F>`;
const NO_REASON = 'No reason provided.';

function base(bannerKey) {
  const e = new EmbedBuilder().setColor(COLOR).setFooter(footer());
  if (B[bannerKey]) e.setImage(B[bannerKey]);
  return e;
}

// Post to mod log channel if configured
async function modLog(guild, embed) {
  if (!MOD_LOG_CHANNEL) return;
  try {
    const ch = await guild.channels.fetch(MOD_LOG_CHANNEL);
    if (ch?.isTextBased()) await ch.send({ embeds: [embed] });
  } catch (_) {}
}

// Check if the bot can act on the target member
function canAct(interaction, target) {
  const me = interaction.guild.members.me;
  if (!target.manageable) return '❌ I don\'t have permission to perform actions on that member. They may be higher than me in the role hierarchy.';
  if (target.id === interaction.user.id) return '❌ You cannot perform this action on yourself.';
  if (target.id === interaction.guild.ownerId) return '❌ You cannot perform this action on the server owner.';
  return null;
}

// ─── EMBEDS ──────────────────────────────────────────────────────────────────
const embeds = {
  dashboard: () => base('dashboard').setDescription(
    `Welcome to **${STUDIO}** — ${TAGLINE}\n\n` +
    `We build custom designs from the ground up, crafted specifically for your brand. ` +
    `Logos, graphics, full identity packages — whatever you need, we make it look effortless.\n\n` +
    `Navigate using the menu below to explore what we offer, our policies, and how to get started.`
  ),

  support: () => base('support')
    .setTitle('🎫  Support')
    .setDescription(
      `Need help? Our team is on standby.\n\n` +
      `Use the ticket system to reach us for order questions, revisions, disputes, or anything ` +
      `else you need assistance with. Please check the FAQ before opening a ticket — you may find ` +
      `your answer there instantly.`
    ),

  partners: () => base('partners')
    .setTitle('🔗  Partners')
    .setDescription(
      `Below you'll find the servers that **${STUDIO}** has chosen to stand behind. ` +
      `Each one was selected for their community standards and the values they uphold.\n\n` +
      `Check the requirements before approaching us — click **Learn More** below.`
    ),

  partnerRequirements: () => new EmbedBuilder()
    .setColor(COLOR)
    .setTitle('📋  Partnership Requirements')
    .setDescription(
      `**${STUDIO}** only affiliates with servers that meet a consistent standard.\n\n` +
      `**Your server must have:**\n` +
      `• 1,000+ members\n` +
      `• A clean, well-structured layout\n` +
      `• No active drama or community disputes\n` +
      `• Content that is positive and constructive\n` +
      `• A staff team that leads by example\n\n` +
      `⭐ Meet the bar? Open a ticket to start the process.\n` +
      `-# Exceptions exist, but servers that miss most requirements are unlikely to be accepted. Stand out.`
    )
    .addFields(
      { name: '💳  Partner Discount', value: 'Partners unlock a **20% discount** on all orders.',         inline: false },
      { name: '📌  Listed Server',    value: 'Your server gets listed in the **#partners** channel.',      inline: false },
      { name: '🎖️  Exclusive Role',   value: 'Receive a hoisted **@Partner** role in our server.',        inline: false },
      { name: '🤝  Shared Growth',    value: 'Partnership means mutual opportunity — we grow together.',   inline: false }
    )
    .setFooter(footer()),

  services: () => base('services').setDescription(
    `Welcome to the **${STUDIO}** services hub.\n\n` +
    `Every order is handled with intention. Select what you need from the menu below to begin, ` +
    `or use the buttons to review pricing and our order terms before committing.\n\n` +
    `-# All orders are bound by our Terms of Service.`
  ),

  packages: () => base('packages')
    .setTitle('📦  Packages')
    .setDescription(
      `**${STUDIO}** offers bundled packages for clients who need more than one piece.\n\n` +
      `Packages are priced to save you money compared to ordering individually. ` +
      `Open a ticket with your needs and your designer will put together a custom quote.`
    )
    .addFields(
      { name: '🖼️  Starter Pack',   value: 'Logo + Banner. Great for new servers looking to establish a look.',            inline: false },
      { name: '🎨  Brand Bundle',   value: 'Logo + Banner + Icon + Social Assets. Full identity, done right.',             inline: false },
      { name: '🏆  Studio Package', value: 'Everything in Brand Bundle + ongoing design support. For serious operations.', inline: false }
    ),

  portfolios: () => base('portfolios')
    .setTitle('🗂️  Designer Portfolios')
    .setDescription(
      `Browse the work our designers have produced for real clients.\n\n` +
      `Each portfolio is a direct window into what to expect when you order. ` +
      `Select a designer from the menu below to view their work.`
    ),

  pricing: () => new EmbedBuilder()
    .setColor(COLOR)
    .setTitle('💰  Pricing')
    .setDescription(
      `Pricing at **${STUDIO}** is set per-project by the designer handling your order, ` +
      `based on scope, complexity, and turnaround requirements. We keep things accessible ` +
      `without cutting corners.\n\nOpen a ticket with your project details to receive a quote.`
    )
    .addFields({
      name: '💳  Accepted Payment Methods',
      value: `**Robux**, **Litecoin**, **PayPal**, **Ethereum**, **Venmo**\n\nPayment availability varies by designer. Confirm your method when opening your ticket.`
    })
    .setFooter(footer()),

  terms: () => new EmbedBuilder()
    .setColor(COLOR)
    .setTitle('📄  Order Terms')
    .addFields(
      { name: '↩️  Refunds',              value: '*Refunds are not issued by default. If both parties agree a refund is warranted, exceptions may be made. Credits may be issued in some cases. Delays do not qualify unless caused by critical circumstances.*' },
      { name: '📋  Required Information', value: '*Clients must provide all assets and details the designer needs to complete the work. Incomplete briefs delay your order.*' },
      { name: '🔔  Communication',        value: '*Excessive pinging or pressure on your designer may result in ticket closure with no refund. Professionalism goes both ways.*' },
      { name: '✅  Final Delivery',       value: '*Once your product is confirmed as delivered, you have a 5–7 business day window to flag concerns. After that, the order is finalized.*' },
      { name: '⏱️  Turnaround Time',      value: '*Completion windows depend on the designer\'s workload and your order complexity. Submit your details quickly to keep things on track.*' }
    )
    .setFooter(footer()),

  feedback: ({ designer, clientUser, rating, product, comments }) =>
    new EmbedBuilder()
      .setColor(COLOR)
      .setImage(B.feedback || null)
      .setTitle('📝  Designer Review')
      .setDescription(`**${clientUser}** has submitted a review for **${designer}**`)
      .addFields(
        { name: '👑  Designer', value: designer,      inline: true  },
        { name: '📦  Product',  value: product,       inline: true  },
        { name: '⭐  Rating',   value: stars(rating), inline: false },
        { name: '💬  Review',   value: comments }
      )
      .setFooter(footer())
      .setTimestamp(),

  // ── Mod embeds ──
  modBan: ({ target, reason, mod, deleteDays }) =>
    new EmbedBuilder()
      .setColor(0xED4245)
      .setTitle('🔨  Member Banned')
      .setThumbnail(target.user.displayAvatarURL())
      .addFields(
        { name: 'Member',  value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Mod',     value: mod.tag,                              inline: true },
        { name: 'Reason',  value: reason,                               inline: false },
        { name: 'Msg Del', value: `${deleteDays} day(s)`,              inline: true },
        { name: 'When',    value: ts(),                                 inline: true }
      )
      .setFooter(modFooter(mod))
      .setTimestamp(),

  modKick: ({ target, reason, mod }) =>
    new EmbedBuilder()
      .setColor(0xFEE75C)
      .setTitle('👢  Member Kicked')
      .setThumbnail(target.user.displayAvatarURL())
      .addFields(
        { name: 'Member', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Mod',    value: mod.tag,                              inline: true },
        { name: 'Reason', value: reason,                               inline: false },
        { name: 'When',   value: ts(),                                 inline: true }
      )
      .setFooter(modFooter(mod))
      .setTimestamp(),

  modTimeout: ({ target, reason, mod, minutes }) =>
    new EmbedBuilder()
      .setColor(0xEB459E)
      .setTitle('⏱️  Member Timed Out')
      .setThumbnail(target.user.displayAvatarURL())
      .addFields(
        { name: 'Member',   value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Mod',      value: mod.tag,                              inline: true },
        { name: 'Duration', value: formatDuration(minutes),              inline: true },
        { name: 'Reason',   value: reason,                               inline: false },
        { name: 'When',     value: ts(),                                 inline: true }
      )
      .setFooter(modFooter(mod))
      .setTimestamp(),

  modUntimeout: ({ target, reason, mod }) =>
    new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle('✅  Timeout Removed')
      .setThumbnail(target.user.displayAvatarURL())
      .addFields(
        { name: 'Member', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Mod',    value: mod.tag,                              inline: true },
        { name: 'Reason', value: reason,                               inline: false },
        { name: 'When',   value: ts(),                                 inline: true }
      )
      .setFooter(modFooter(mod))
      .setTimestamp(),

  modWarn: ({ target, reason, mod }) =>
    new EmbedBuilder()
      .setColor(0xFEE75C)
      .setTitle('⚠️  Member Warned')
      .setThumbnail(target.user.displayAvatarURL())
      .addFields(
        { name: 'Member', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: 'Mod',    value: mod.tag,                              inline: true },
        { name: 'Reason', value: reason,                               inline: false },
        { name: 'When',   value: ts(),                                 inline: true }
      )
      .setFooter(modFooter(mod))
      .setTimestamp(),

  modPurge: ({ amount, channel, mod, targetUser }) =>
    new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🧹  Messages Purged')
      .addFields(
        { name: 'Channel',  value: `<#${channel.id}>`,                 inline: true },
        { name: 'Deleted',  value: `${amount} message(s)`,             inline: true },
        { name: 'Filter',   value: targetUser ? `<@${targetUser.id}>` : 'All users', inline: true },
        { name: 'Mod',      value: mod.tag,                            inline: true },
        { name: 'When',     value: ts(),                               inline: true }
      )
      .setFooter(modFooter(mod))
      .setTimestamp(),

  modLock: ({ channel, reason, mod, locked }) =>
    new EmbedBuilder()
      .setColor(locked ? 0xED4245 : 0x57F287)
      .setTitle(locked ? '🔒  Channel Locked' : '🔓  Channel Unlocked')
      .addFields(
        { name: 'Channel', value: `<#${channel.id}>`, inline: true },
        { name: 'Mod',     value: mod.tag,             inline: true },
        { name: 'Reason',  value: reason,              inline: false },
        { name: 'When',    value: ts(),                inline: true }
      )
      .setFooter(modFooter(mod))
      .setTimestamp(),

  modAnnounce: ({ title, message, mod }) =>
    new EmbedBuilder()
      .setColor(COLOR)
      .setTitle(`📢  ${title}`)
      .setDescription(message)
      .setFooter({ text: `Announced by ${mod.tag}`, iconURL: B.footerIcon || undefined })
      .setTimestamp(),

  userInfo: (member) => {
    const roles = member.roles.cache
      .filter(r => r.id !== member.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => `<@&${r.id}>`)
      .slice(0, 10)
      .join(', ') || 'None';

    return new EmbedBuilder()
      .setColor(member.displayColor || COLOR)
      .setTitle(`👤  ${member.user.tag}`)
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'User ID',     value: member.id,                                                                     inline: true  },
        { name: 'Nickname',    value: member.nickname || 'None',                                                     inline: true  },
        { name: 'Bot?',        value: member.user.bot ? 'Yes' : 'No',                                               inline: true  },
        { name: 'Joined Server', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`,                       inline: true  },
        { name: 'Joined Discord', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`,               inline: true  },
        { name: 'Timed Out?',  value: member.communicationDisabledUntilTimestamp > Date.now() ? `Until <t:${Math.floor(member.communicationDisabledUntilTimestamp / 1000)}:R>` : 'No', inline: true },
        { name: `Top Roles (${Math.min(member.roles.cache.size - 1, 10)})`, value: roles, inline: false }
      )
      .setFooter(footer())
      .setTimestamp();
  },
};

// ─── COMPONENTS ──────────────────────────────────────────────────────────────
function dashboardSelect() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('dashboard_nav')
      .setPlaceholder('Navigate the Dashboard')
      .addOptions(
        new StringSelectMenuOptionBuilder().setLabel('🏠 Overview').setValue('overview').setDescription('Studio introduction'),
        new StringSelectMenuOptionBuilder().setLabel('🛍️ Services').setValue('services').setDescription('What we offer'),
        new StringSelectMenuOptionBuilder().setLabel('📦 Packages').setValue('packages').setDescription('Bundled service deals'),
        new StringSelectMenuOptionBuilder().setLabel('🔗 Partners').setValue('partners').setDescription('Our partner servers'),
        new StringSelectMenuOptionBuilder().setLabel('📄 Order Terms').setValue('terms').setDescription('Policies and rules'),
        new StringSelectMenuOptionBuilder().setLabel('🗂️ Portfolios').setValue('portfolios').setDescription('Designer work samples'),
      )
  );
}
function dashboardButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('open_ticket').setLabel('Open a Ticket').setStyle(ButtonStyle.Secondary).setEmoji('🎫'),
    new ButtonBuilder().setCustomId('view_services').setLabel('Services').setStyle(ButtonStyle.Secondary).setEmoji('🛍️'),
  );
}
function partnersButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('partner_reqs').setLabel('Learn More').setStyle(ButtonStyle.Secondary).setEmoji('❓'),
  );
}
function partnersSelect() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('view_partners')
      .setPlaceholder('View Partner Servers')
      .addOptions(
        new StringSelectMenuOptionBuilder().setLabel('Partner Server 1').setValue('p1').setDescription('Add your partner here'),
        new StringSelectMenuOptionBuilder().setLabel('Partner Server 2').setValue('p2').setDescription('Add your partner here'),
      )
  );
}
function servicesSelect() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('begin_order')
      .setPlaceholder('Select a Service to Order')
      .addOptions(
        new StringSelectMenuOptionBuilder().setLabel('🖼️ Logo Design').setValue('logo').setDescription('Custom logo tailored to your brand'),
        new StringSelectMenuOptionBuilder().setLabel('🎨 Banner Design').setValue('banner').setDescription('Server or social banners'),
        new StringSelectMenuOptionBuilder().setLabel('📦 Full Package').setValue('package').setDescription('Bundle deal — more value, one ticket'),
        new StringSelectMenuOptionBuilder().setLabel('✏️ Other / Custom').setValue('custom').setDescription('Something specific? Tell us'),
      )
  );
}
function servicesButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('view_pricing').setLabel('Pricing').setStyle(ButtonStyle.Secondary).setEmoji('💰'),
    new ButtonBuilder().setCustomId('view_terms').setLabel('Order Terms').setStyle(ButtonStyle.Secondary).setEmoji('📋'),
    new ButtonBuilder().setCustomId('go_dashboard').setLabel('Dashboard').setStyle(ButtonStyle.Secondary).setEmoji('🏠'),
  );
}
function portfoliosSelect() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('view_portfolio')
      .setPlaceholder('Select a Designer')
      .addOptions(
        new StringSelectMenuOptionBuilder().setLabel('Designer 1').setValue('d1').setDescription('View their work'),
        new StringSelectMenuOptionBuilder().setLabel('Designer 2').setValue('d2').setDescription('View their work'),
      )
  );
}

// ─── UTILITY ─────────────────────────────────────────────────────────────────
function formatDuration(minutes) {
  if (minutes < 60)   return `${minutes}m`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return `${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h`;
}

// ─── INTERACTION HANDLER ─────────────────────────────────────────────────────
client.on('interactionCreate', async interaction => {
  try {
    if (interaction.isChatInputCommand()) {
      const { commandName } = interaction;

      // ── Studio commands ────────────────────────────────────────────────────
      if (commandName === 'dashboard') return interaction.reply({ embeds: [embeds.dashboard()], components: [dashboardSelect(), dashboardButtons()] });
      if (commandName === 'partners')  return interaction.reply({ embeds: [embeds.partners()],  components: [partnersButtons(), partnersSelect()] });
      if (commandName === 'services')  return interaction.reply({ embeds: [embeds.services()],  components: [servicesSelect(), servicesButtons()] });
      if (commandName === 'terms')     return interaction.reply({ embeds: [embeds.pricing(), embeds.terms()], ephemeral: true });
      if (commandName === 'packages')  return interaction.reply({ embeds: [embeds.packages()] });
      if (commandName === 'portfolios') return interaction.reply({ embeds: [embeds.portfolios()], components: [portfoliosSelect()] });

      if (commandName === 'feedback') {
        const designer  = interaction.options.getUser('designer');
        const clientUsr = interaction.options.getUser('client');
        return interaction.reply({
          embeds: [embeds.feedback({
            designer:   `<@${designer.id}>`,
            clientUser: `<@${clientUsr.id}>`,
            rating:   interaction.options.getInteger('rating'),
            product:  interaction.options.getString('product'),
            comments: interaction.options.getString('comments'),
          })]
        });
      }

      // ── Moderation commands ────────────────────────────────────────────────

      if (commandName === 'ban') {
        const target     = await interaction.guild.members.fetch(interaction.options.getUser('user').id).catch(() => null);
        const reason     = interaction.options.getString('reason') || NO_REASON;
        const deleteDays = interaction.options.getInteger('delete_days') ?? 0;
        if (!target) return interaction.reply({ content: '❌ Could not find that member.', ephemeral: true });
        const err = canAct(interaction, target);
        if (err) return interaction.reply({ content: err, ephemeral: true });

        await target.ban({ reason, deleteMessageDays: deleteDays });
        const embed = embeds.modBan({ target, reason, mod: interaction.user, deleteDays });
        await modLog(interaction.guild, embed);
        return interaction.reply({ embeds: [embed] });
      }

      if (commandName === 'kick') {
        const target = await interaction.guild.members.fetch(interaction.options.getUser('user').id).catch(() => null);
        const reason = interaction.options.getString('reason') || NO_REASON;
        if (!target) return interaction.reply({ content: '❌ Could not find that member.', ephemeral: true });
        const err = canAct(interaction, target);
        if (err) return interaction.reply({ content: err, ephemeral: true });

        await target.kick(reason);
        const embed = embeds.modKick({ target, reason, mod: interaction.user });
        await modLog(interaction.guild, embed);
        return interaction.reply({ embeds: [embed] });
      }

      if (commandName === 'timeout') {
        const target  = await interaction.guild.members.fetch(interaction.options.getUser('user').id).catch(() => null);
        const minutes = interaction.options.getInteger('minutes');
        const reason  = interaction.options.getString('reason') || NO_REASON;
        if (!target) return interaction.reply({ content: '❌ Could not find that member.', ephemeral: true });
        const err = canAct(interaction, target);
        if (err) return interaction.reply({ content: err, ephemeral: true });

        await target.timeout(minutes * 60 * 1000, reason);
        const embed = embeds.modTimeout({ target, reason, mod: interaction.user, minutes });
        await modLog(interaction.guild, embed);
        return interaction.reply({ embeds: [embed] });
      }

      if (commandName === 'untimeout') {
        const target = await interaction.guild.members.fetch(interaction.options.getUser('user').id).catch(() => null);
        const reason = interaction.options.getString('reason') || NO_REASON;
        if (!target) return interaction.reply({ content: '❌ Could not find that member.', ephemeral: true });
        const err = canAct(interaction, target);
        if (err) return interaction.reply({ content: err, ephemeral: true });

        await target.timeout(null, reason);
        const embed = embeds.modUntimeout({ target, reason, mod: interaction.user });
        await modLog(interaction.guild, embed);
        return interaction.reply({ embeds: [embed] });
      }

      if (commandName === 'warn') {
        const target = await interaction.guild.members.fetch(interaction.options.getUser('user').id).catch(() => null);
        const reason = interaction.options.getString('reason');
        if (!target) return interaction.reply({ content: '❌ Could not find that member.', ephemeral: true });
        const err = canAct(interaction, target);
        if (err) return interaction.reply({ content: err, ephemeral: true });

        // DM the user their warning
        try {
          await target.user.send({
            embeds: [new EmbedBuilder()
              .setColor(0xFEE75C)
              .setTitle(`⚠️  You've been warned in ${interaction.guild.name}`)
              .setDescription(`**Reason:** ${reason}`)
              .setFooter({ text: STUDIO })
              .setTimestamp()
            ]
          });
        } catch (_) { /* DMs closed, continue anyway */ }

        const embed = embeds.modWarn({ target, reason, mod: interaction.user });
        await modLog(interaction.guild, embed);
        return interaction.reply({ embeds: [embed] });
      }

      if (commandName === 'purge') {
        const amount     = interaction.options.getInteger('amount');
        const targetUser = interaction.options.getUser('user');
        await interaction.deferReply({ ephemeral: true });

        let messages = await interaction.channel.messages.fetch({ limit: 100 });
        if (targetUser) messages = messages.filter(m => m.author.id === targetUser.id);
        const toDelete = [...messages.values()].slice(0, amount);

        const deleted = await interaction.channel.bulkDelete(toDelete, true);
        const embed = embeds.modPurge({ amount: deleted.size, channel: interaction.channel, mod: interaction.user, targetUser });
        await modLog(interaction.guild, embed);
        return interaction.editReply({ content: `🧹 Deleted **${deleted.size}** message(s).` });
      }

      if (commandName === 'slowmode') {
        const seconds = interaction.options.getInteger('seconds');
        await interaction.channel.setRateLimitPerUser(seconds, `Set by ${interaction.user.tag}`);
        const msg = seconds === 0
          ? `✅ Slowmode disabled in <#${interaction.channel.id}>.`
          : `✅ Slowmode set to **${seconds}s** in <#${interaction.channel.id}>.`;
        return interaction.reply({ content: msg });
      }

      if (commandName === 'lock') {
        const reason = interaction.options.getString('reason') || NO_REASON;
        await interaction.channel.permissionOverwrites.edit(
          interaction.guild.roles.everyone,
          { SendMessages: false },
          { reason: `Locked by ${interaction.user.tag}: ${reason}` }
        );
        const embed = embeds.modLock({ channel: interaction.channel, reason, mod: interaction.user, locked: true });
        await modLog(interaction.guild, embed);
        return interaction.reply({ embeds: [embed] });
      }

      if (commandName === 'unlock') {
        const reason = interaction.options.getString('reason') || NO_REASON;
        await interaction.channel.permissionOverwrites.edit(
          interaction.guild.roles.everyone,
          { SendMessages: null },
          { reason: `Unlocked by ${interaction.user.tag}: ${reason}` }
        );
        const embed = embeds.modLock({ channel: interaction.channel, reason, mod: interaction.user, locked: false });
        await modLog(interaction.guild, embed);
        return interaction.reply({ embeds: [embed] });
      }

      if (commandName === 'userinfo') {
        const user   = interaction.options.getUser('user');
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);
        if (!member) return interaction.reply({ content: '❌ Could not find that member.', ephemeral: true });
        return interaction.reply({ embeds: [embeds.userInfo(member)], ephemeral: true });
      }

      if (commandName === 'announce') {
        const title   = interaction.options.getString('title');
        const message = interaction.options.getString('message');
        const ping    = interaction.options.getString('ping') || null;
        const embed   = embeds.modAnnounce({ title, message, mod: interaction.user });
        await interaction.reply({ content: ping ? ping : undefined, embeds: [embed] });
      }
    }

    // ── Buttons ──────────────────────────────────────────────────────────────
    if (interaction.isButton()) {
      const id = interaction.customId;
      if (id === 'open_ticket')   return interaction.reply({ content: '🎫 Head to the ticket channel and open a support ticket — our team will pick it up shortly.', ephemeral: true });
      if (id === 'view_services') return interaction.reply({ embeds: [embeds.services()], components: [servicesSelect(), servicesButtons()], ephemeral: true });
      if (id === 'partner_reqs')  return interaction.reply({ embeds: [embeds.partnerRequirements()], ephemeral: true });
      if (id === 'view_pricing')  return interaction.reply({ embeds: [embeds.pricing()], ephemeral: true });
      if (id === 'view_terms')    return interaction.reply({ embeds: [embeds.terms()], ephemeral: true });
      if (id === 'go_dashboard')  return interaction.reply({ embeds: [embeds.dashboard()], components: [dashboardSelect(), dashboardButtons()], ephemeral: true });
    }

    // ── Select Menus ─────────────────────────────────────────────────────────
    if (interaction.isStringSelectMenu()) {
      const id  = interaction.customId;
      const val = interaction.values[0];
      if (id === 'dashboard_nav') {
        if (val === 'overview')   return interaction.reply({ embeds: [embeds.dashboard()], ephemeral: true });
        if (val === 'services')   return interaction.reply({ embeds: [embeds.services()], components: [servicesSelect(), servicesButtons()], ephemeral: true });
        if (val === 'packages')   return interaction.reply({ embeds: [embeds.packages()], ephemeral: true });
        if (val === 'partners')   return interaction.reply({ embeds: [embeds.partners()], components: [partnersButtons(), partnersSelect()], ephemeral: true });
        if (val === 'terms')      return interaction.reply({ embeds: [embeds.pricing(), embeds.terms()], ephemeral: true });
        if (val === 'portfolios') return interaction.reply({ embeds: [embeds.portfolios()], components: [portfoliosSelect()], ephemeral: true });
      }
      if (id === 'begin_order')   return interaction.reply({ content: `📋 You've selected **${val}**. Open an order ticket in the appropriate channel with your project details.`, ephemeral: true });
      if (id === 'view_partners') return interaction.reply({ content: `🔗 Partner details coming soon — check the **#partners** channel for invite links.`, ephemeral: true });
      if (id === 'view_portfolio') return interaction.reply({ content: `🗂️ Portfolio for **${val}** — add their portfolio link here.`, ephemeral: true });
    }

  } catch (err) {
    console.error('Interaction error:', err);
    const msg = { content: '⚠️ Something went wrong. Please try again.', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(msg).catch(() => {});
    } else {
      await interaction.reply(msg).catch(() => {});
    }
  }
});

// ─── READY ───────────────────────────────────────────────────────────────────
client.once('ready', async () => {
  console.log(`✅ ${client.user.tag} is online`);
  const rest  = new REST({ version: '10' }).setToken(TOKEN);
  const route = GUILD_ID
    ? Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID)
    : Routes.applicationCommands(CLIENT_ID);
  try {
    await rest.put(route, { body: commands });
    console.log('✅ Slash commands registered');
  } catch (e) {
    console.error('❌ Command registration failed:', e);
  }
});

client.login(TOKEN);

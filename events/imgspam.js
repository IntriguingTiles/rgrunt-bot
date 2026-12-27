const { GuildMember, PermissionsBitField, Message, ChannelType, EmbedBuilder, escapeMarkdown, AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, Interaction } = require("discord.js"); // eslint-disable-line no-unused-vars
const imghash = require("imghash");
const colors = require("../utils/colors");
const truncate = require("../utils/truncate");
const fetch = require("node-fetch").default;
const leven = require("leven").default;

/** @type {import("../types").ClientExt} */
let client;

/**
 * @param {import("../types").ClientExt} c
 */
exports.register = c => {
    client = c;
    c.on("messageCreate", messageCreate);
    c.on("messageUpdate", messageUpdate);
    c.on("interactionCreate", interactionCreate);
};

/**
 * @param {import("../types").ClientExt} c
 */
exports.deregister = c => {
    c.removeListener("messageCreate", messageCreate);
    c.removeListener("messageUpdate", messageUpdate);
    c.removeListener("interactionCreate", interactionCreate);
};

const hashes = [
    "f862f1e07c70f03c",
    "f862f1e07478c07e",
    "c11f7f1040fe1f1c",
    "f4267e303e383e38",
    "40fefe40f0f0f078",
    "063fbf20b0d93c3c",
    "ff0040fe0f0fff00",
    "f8b0e0ae636c6b2c",
    "f46178787e303f22",
    "f8b0e48ee3686b2c",
    "f8b0e0cee3686b2c",
    "ff0060dd0f0f1f0e",
    "ff0068dc0f0f1f0e",
    "f46178787e307e22",
    "18bd1d0f0f4ee1e1",
    "f862f1e07e60be60",
    "18bd9c0f0f4ee1e1",
    "f4617c687e303f22",
    "f4617c687e307e22",
    "f862e1e17e60be60",
    "f4617c687e303e32",
    "f46178787e303e32",
    "c4c786f8f0f0f0f0",
    "c03f3f9080fede18",
    "f46178787e307e30",
    "f862f1e07e603ee0",
    "38f8c0eee6626a2e",
    "f868e370c07e70f8",
    "00ff7f20e07a3c0f",
    "02fefe40f0787878",
    "c03fe730227e14f3",
    "00ff00ff7c387e14",
    "fd10381f3f181f1c",
    "40fefac0f0e2f078",
    "40fefe4030fcf870",
    "40fefe4020fef870",
    "1c3eb39180fdd8d8",
    "f862707c7e303e70",
    "00fffe4080fe70f8",
    "d87860fcbc2a6867",
    "b0f8c0eece626a2e",
    "00ffd2d1d4d4c707",
    "7cb0fc84f0e4707c",
    "f8e040f77f40614f",
    "1f687c64741d9f18",
    "3f0303fc7878f0f0",
    "ff0068dc1e0f1f0e",
    "ff00689d0f0f1f0e",
    "18bd1d0f0f4ee361",
    "f8b0e0aee3686b2c",
    "38f840efe6626a2e",
    "38f8c0eece626a2e",
    "00ffec2c283f1f0e",
    "f862e1e17e603ee0",
    "ff00689d1e0f1f0e",
    "30fcc6b194f4c707",
    "60fc3c3c7878fc03",
    "0cfceec0c8f850fc",
    "60fc7c387878fe02",
    "c81f0e1f7a383c3c",
    "38f840fee6626a2e",
    "ff0080df3e31383e",
    "ff001e0f34bc387c",
    "77031f07270f3c3c",
    "3f0c3cacf0e4387c",
    "f078c0cfdc4cdd50",
    "f870e0a7632eab2c",
    "7709413f7f08f0f0",
    "7f043e0e38bc7878",
    "f1262c3e1e1e0f0f",
    "f078e0ce665a6e38",
    "00ffe0ec381f1f07",
    "40fe027f1f13ff00",
    "ff00c8f83c3cfcc0",
    "ff00033f1f1cfd40",
    "ff0060dd1e0f1f0e",
    "ff0040ef0f0fff00",
    "d0c786f8f0f0f0f0",
    "ff00883f1e1e3f03",
    "f0f0e0f81e1e7ec0",
    "f0f020fe3e1cfe80",
    "f0f020fe3e2cfe80",
    "f01d0f0f0f0f0f0f",
    "ff00605f0f0f0f87",
    "01df7c385c3ce2f0",
    "80fe38f8f870f0f0",
    "7f010f0f0f0f0f0f",
    "ff00c1f878f0f0e1",
    "f08ef0f072f0d592",
    "243f1e1e3f051d47",
    "f862f0f07e60b07c",
    "f8b0e48e6b686b2c",
    "1cb91d0f0f4ee1e1",
    "19b91d0f0f4ee1e1",
    "7f01072f0f0f0f0f",
    "30fce2b194f4c70d",
    "03edd0f8f0f0c707",
    "ff00c1f8f0f0f0f0",
    "ff00c2f878f0f0f0",
    "ff0043f878f0f0f0",
    "343e7e44fb01c707",
    "3f090f0f0f0f0f0f",
    "876c787878f0f0f0",
    "e075e178607e7e30",
    "fe80c0de0f0f1f07",
    "40fefac0f0e27878",
    "a07e7f2080feb0f8",
    "407f2a3e00fff0f0",
    "607e3e1c2c3e7e60",
    "c17c7c3878f0f0f0",
];

const maxDistance = 7;

/**
 * 
 * @param {Message} msg 
 */
async function detectAndHandleSpam(msg) {
    if (msg.guild.id !== "154305477323390976") return;
    if (msg.attachments.size < 2) return;
    if (msg.author.bot) return;
    if (!msg.deletable) return;
    if (msg.member?.permissions.has(PermissionsBitField.Flags.ManageGuild)) return;
    if (msg.channel.isThread() && msg.channel.parent?.type === ChannelType.GuildForum) return;
    const strictMatch = msg.attachments !== 4;

    for (let i = 0; i < msg.attachments.size; i++) {
        const attach = msg.attachments.at(i);
        if (attach.contentType !== "image/jpeg" && attach.contentType !== "image/png") continue;
        const res = await fetch(attach.url);
        if (!res.ok) continue;
        const buf = await res.buffer();
        const hash = await imghash.hash(buf);

        if (hashes.includes(hash) || (!strictMatch && hashes.some(v => leven(hash, v) <= maxDistance))) {
            const logCh = msg.guild.channels.cache.get("970048913706987540");
            if (!logCh) return;
            const embed = new EmbedBuilder();

            embed.setColor(colors.ORANGE);
            embed.setAuthor({ name: "Message Deleted", iconURL: msg.author.displayAvatarURL() });
            embed.addFields([{ name: "Author", value: `${msg.author} ${escapeMarkdown(msg.author.tag)}`, inline: true }]);
            embed.addFields([{ name: "Channel", value: `${msg.channel}`, inline: true }]);

            if (msg.content.length !== 0) embed.addFields([{ name: "Contents", value: truncate(msg.content, 300, 8) }]);

            if (msg.attachments.size !== 0) {
                let attachments = "";

                msg.attachments.forEach(attachment => {
                    attachments += `${attachment.proxyURL}\n`;
                });

                embed.addFields([{ name: "Attachments", value: attachments }]);
            }

            embed.setFooter({ text: `ID: ${msg.id}` });
            embed.setTimestamp();

            embed.addFields([{ name: "Deleted by", value: `${client.user} ${escapeMarkdown(client.user.tag)}` }]);
            if (hashes.includes(hash)) embed.addFields([{ name: "Reason", value: `Image ${i + 1} hash match (\`${hash}\`)` }]);
            else {
                const mostSimilar = hashes.map(v => {
                    return { distance: leven(hash, v), hash: v };
                }).filter(v => v.distance <= maxDistance).sort((a, b) => b.distance - a.distance)[0];
                embed.addFields([{ name: "Reason", value: `Image ${i + 1} hash distance below threshold (hash: \`${hash}\`, similar hash: \`${mostSimilar.hash}\`, distance: \`${mostSimilar.distance}\`)` }]);
            }

            const row = new ActionRowBuilder().addComponents([
                new ButtonBuilder()
                    .setLabel("Kick")
                    .setStyle(ButtonStyle.Danger)
                    .setCustomId(`kick_${msg.author.id}`)
            ]);

            await logCh.send({ embeds: [embed], files: [...msg.attachments.values()].map(v => new AttachmentBuilder(v.url)), components: [row.toJSON()] });
            msg.delete();
            return;
        }
    }
}

async function messageCreate(msg) {
    detectAndHandleSpam(msg);
}

/**
 * @param {Message} oldMsg 
 * @param {Message} newMsg 
 */
async function messageUpdate(oldMsg, newMsg) {
    if (newMsg.attachments.size > oldMsg.attachments.size) detectAndHandleSpam(newMsg);
}

/**
 * 
 * @param {Interaction} intr 
 * @returns 
 */
async function interactionCreate(intr) {
    if (intr.guild.id !== "154305477323390976" || !intr.isButton()) return;

    if (intr.customId.startsWith("kick_")) {
        const target = intr.customId.replace("kick_", "");
        await intr.deferReply();
        try {
            await intr.guild.members.kick(target, `Scam (kicked by ${intr.user.username} (${intr.user.id}))`);
            return intr.followUp({ content: `${intr.user}: kicked <@${target}>.` });
        } catch {
            return intr.followUp({ content: `${intr.user}: failed to kick <@${target}>.` });
        }
    }
}
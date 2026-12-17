const express = require('express');
const fs = require('fs-extra');
const path = require('path');
const { exec } = require('child_process');
const router = express.Router();
const pino = require('pino');
const cheerio = require('cheerio');
const { Octokit } = require('@octokit/rest');
const mongoose = require('mongoose');
const moment = require('moment-timezone');
const Jimp = require('jimp');
const crypto = require('crypto');
const axios = require('axios');
const os = require('os');
const { sms, downloadMediaMessage } = require("./msg");
const ytdl = require('ytdl-core');
const {
    default: makeWASocket,
    useMultiFileAuthState,
    delay,
    getContentType,
    makeCacheableSignalKeyStore,
    Browsers,
    jidNormalizedUser,
    downloadContentFromMessage,
    proto,
    prepareWAMessageMedia,
    generateWAMessageFromContent,
    S_WHATSAPP_NET
} = require('@whiskeysockets/baileys');

const config = {
    AUTO_VIEW_STATUS: 'true',
    AUTO_LIKE_STATUS: 'true',
    AUTO_RECORDING: 'false',
    WORK_TYPE: 'public',
    PRESENCE: 'available',
    ANTI_CALL: 'off',
    AUTO_READ_MESSAGE: 'cmd',
    AUTO_LIKE_EMOJI: ['🩷','❤️','💛','💚','🩵','💙','💜','🖤','🩶','🤍'],
    PREFIX: '.',
    MAX_RETRIES: 5,
    GROUP_INVITE_LINK: 'https://chat.whatsapp.com/In71nnpJ1DZ7UuGW1k9IKp?mode=wwc',
    ADMIN_LIST_PATH: './admin.json',
    RCD_IMAGE_PATH: 'https://i.ibb.co/00PHdSy/20251017-101747.jpg',
    NEWSLETTER_JID: '120363402692406518@newsletter',
    NEWSLETTER_MESSAGE_ID: '428',
    OTP_EXPIRY: 300000,
    OWNER_NUMBER: '94766619363',
    CHANNEL_LINK: 'https://whatsapp.com/channel/0029VbBbLMlDTkK6CIgcgO0g',
    AUTO_REPLY_STATUS: 'false',
    AUTO_REPLY_MESSAGES: [
        "🌟 ඔයාගෙ post එක තරුවක් වගේ චබලනවා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
        "🔥 මචන්, මේක ගිනි තියලා trending යන එකක් !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
              "💖 හිතට ගලපු ලස්සන ! Keep shining !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌈 ඔයාගෙ style එක වර්ණ ගන්න රෝස මලක් වගේ !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😎 Cool Vibe එකක් ! උබ තමයි boss !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌊 මේ post එක මුහුදු රැල්ලක් වගේ ගලා යනවා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🎶 ඔයාගෙ vibe එකට තාලෙට ඉන්න තරම් feel එකක් !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💥 Bomb එකක් ! Share කරන්නම ඕන !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌙 රෑට හඳ බලන්න ඕන නැහැ , ඔයාගෙ post එක ඇති !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😍 Lassana wenne kohomada ? මගේ හිත උණු කරනවා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🦋 ඔයාගෙ style එක සමනලයෙක් වගේ පියඹනවා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💯 Perfect shot ! ඔයාගෙ level එක වෙනම එකක් !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌸 මල් පිපිලා වගේ ලස්සන post එකක් !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😜 කෝලිකුට්ටු vibe එක ! උබ තමයි king !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌟 Star එකක් වගේ shine කරන post එක !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🎉 Party mood එකක් දැනෙනවා ! Keep rocking !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💫 ඔයාගෙ post එක අහසේ තරු රටාවක් වගේ !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😌 Simple උනත් deep ! Respect මචන් !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🍂 සරත් රිතුවේ හීනයක් වගේ ලස්සන !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🤩 Wahh, මේක බලලා ඇස් ගල් උනා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🦁 Power එක ! උබ තමයි සිංහයා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🎨 චිත්‍රයක් ඇඳලා වගේ post එකක් !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😇 Talent එක over flow ! දෙවියන්ගේ creation එක !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌊 Tsunami එකක් වගේ vibe එක ! Keep it up !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💎 Diamond එකක් වගේ බබලන style එක !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😎 Swag එක ඉහළින් ! උබ තමයි trend setter !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌹 රෝස මලකටත් වඩා ලස්සන post එක !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🚀 අභ්‍යවකාශ යන්න ලෑස්තියි මේ vibe එක !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💥 Explosion එකක් ! මේක viral යන එකක් !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌟 ඔයාගෙ post එක ආලෝකයක් වගේ දිලිසෙනවා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😍 හිත ගත්ත ලස්සන ! Keep posting !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🎶 Rhythm එකක් තියෙන post එක ! Dance karamu !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌈 වර්ණ ගන්න හැටි ! මේක masterpiece එකක් !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😜 Crazy vibe එක ! ඔයා ඉස්සරහටම යනවා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💖 Heartfelt post එක ! හිතට ලං වෙනවා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌸 මල් වැස්සක් වගේ ලස්සනයි !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🦄 Unique එකක් ! උබේ style එක වෙනම !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😎 Boss level energy ! උබ තමයි pro !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌙 Moonlight වගේ soft උනත් powerful !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💫 තරු රෑනක් බලන්න ඕන නැහැ , ඔයා විතරක් ඇති !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🎉 Celebration mode on ! Lassana post එක !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌊 Ocean vibe එක ! Deep උනත් cool !\n\n> *ᴜꜱᴇ ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😍 Eye catching ! මේක බලලා හිත stop උනා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🦁 Lion king vibes ! උබ තමයි ruler !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌟 Star quality ! Trending යන එක confirmed !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🎨 Art piece එකක් ! උබේ talent එක top !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😜 Mad fun energy ! Keep it rolling !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💖 Pure love post එක ! හිතට කා වදිනවා !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🌸 Flower power ! Lassana wenne mehemai !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "💯 Post eka patta bn !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😲 Oyaa thamai real dial eka !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "📸 CamShot eka super bn !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "👑 King level status ekak !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🔥 සුපිරි vibe ekak bn !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "❤️ මට මේකට ගොඩක් ආසයි !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🖼️ Arts Next level bn meka !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🎯 Target Archive karala ! Congratulations !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "😻 Meka hari attractive !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🍃 Smart + Stylish !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🫶 Love this vibe !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
  "🔝 High class post ekak !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`",
        "🚀 Rocket speed එකේ style ! Keep flying !\n\n> *ᴜꜱᴇ ᴛʜᴇ ʙᴇʟᴏᴡ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ ᴛᴏ ʏᴏᴜʀ ᴡʜᴀᴛꜱᴀᴘᴘ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`"
    ]
};

const activeSockets = new Map();
const socketCreationTime = new Map();
const SESSION_BASE_PATH = './session';
const NUMBER_LIST_PATH = './numbers.json';
const otpStore = new Map();

// MongoDB Schema
const SessionSchema = new mongoose.Schema({
    number: { type: String, unique: true, required: true },
    creds: { type: Object, required: true },
    config: { type: Object },
    updatedAt: { type: Date, default: Date.now }
});
const Session = mongoose.model('Session', SessionSchema);

// Optimize MongoDB connection with single connection pool
let mongooseConnectionPromise = null;
async function connectMongoDB() {
    if (mongooseConnectionPromise) return mongooseConnectionPromise;

    const mongoUri = process.env.MONGO_URI || 'mongodb+srv://acdmdlite_db_user:ACDMDLITE2025@cluster0.4yn8khl.mongodb.net/ACDMD101?retryWrites=true&w=majority&appName=Cluster0';
    const maxRetries = 5;
    let retries = 0;

    mongooseConnectionPromise = new Promise(async (resolve, reject) => {
        while (retries < maxRetries) {
            try {
                await mongoose.connect(mongoUri, {
                    serverSelectionTimeoutMS: 5000,
                    maxPoolSize: 10, // Increased pool size for stability
                    connectTimeoutMS: 10000,
                });
                console.log('Connected to MongoDB');
                resolve();
                return;
            } catch (error) {
                retries++;
                console.error(`MongoDB connection attempt ${retries}/${maxRetries} failed:`, error.message);
                if (retries === maxRetries) {
                    console.error('Max retries reached. Exiting process...');
                    reject(error);
                    process.exit(1);
                }
                await delay(5000 * retries);
            }
        }
    });

    return mongooseConnectionPromise;
}

connectMongoDB().catch(err => {
    console.error('Failed to initialize MongoDB connection:', err);
    process.exit(1);
});

if (!fs.existsSync(SESSION_BASE_PATH)) {
    fs.mkdirSync(SESSION_BASE_PATH, { recursive: true });
}

// Optimize socket health check
function startSocketHealthCheck() {
    setInterval(async () => {
        console.log('Running socket health check...');
        for (const [number, socket] of activeSockets.entries()) {
            try {
                if (!socket || socket.ws.readyState !== socket.ws.OPEN) {
                    console.warn(`Socket for ${number} is not open or null. Reconnecting...`);
                    activeSockets.delete(number);
                    socketCreationTime.delete(number);
                    if (socket) socket.end();
                    const mockRes = { headersSent: false, send: () => {}, status: () => mockRes };
                    await EmpirePair(number, mockRes);
                }
            } catch (error) {
                console.error(`Health check failed for ${number}:`, error);
                activeSockets.delete(number);
                socketCreationTime.delete(number);
                if (socket) socket.end();
            }
        }
    }, 300000); // Increased to 5 minutes to reduce CPU load
}

startSocketHealthCheck();

function initialize() {
    activeSockets.clear();
    socketCreationTime.clear();
    console.log('Cleared active sockets and creation times on startup');
}

async function autoReconnectOnStartup() {
    try {
        let numbers = [];
        if (fs.existsSync(NUMBER_LIST_PATH)) {
            numbers = await fs.readJson(NUMBER_LIST_PATH);
            console.log(`Loaded ${numbers.length} numbers from numbers.json`);
        } else {
            console.warn('No numbers.json found, checking MongoDB for sessions...');
        }

        const sessions = await Session.find({}, 'number').lean();
        const mongoNumbers = sessions.map(s => s.number);
        console.log(`Found ${mongoNumbers.length} numbers in MongoDB sessions`);

        numbers = [...new Set([...numbers, ...mongoNumbers])];
        if (numbers.length === 0) {
            console.log('No numbers found in numbers.json or MongoDB, skipping auto-reconnect');
            return;
        }

        console.log(`Attempting to reconnect ${numbers.length} sessions...`);
        for (const number of numbers) {
            if (activeSockets.size >= 100) {
                console.warn(`Max bot limit (100) reached. Skipping ${number}`);
                continue;
            }
            let retryCount = 0;
            const maxRetries = 5;
            while (retryCount < maxRetries) {
                if (activeSockets.has(number)) {
                    console.log(`Number ${number} already connected, skipping`);
                    break;
                }
                const mockRes = { headersSent: false, send: () => {}, status: () => mockRes };
                try {
                    await EmpirePair(number, mockRes);
                    console.log(`Initiated reconnect for ${number}`);
                    break;
                } catch (error) {
                    retryCount++;
                    console.error(`Failed to reconnect ${number} (attempt ${retryCount}/${maxRetries}):`, error);
                    if (retryCount === maxRetries) {
                        console.error(`Max retries reached for ${number}. Skipping.`);
                    } else {
                        await delay(10000 * retryCount);
                    }
                }
            }
            await delay(1000); // Reduced delay between connections for faster startup
        }
    } catch (error) {
        console.error('Auto-reconnect on startup failed:', error);
    }
}

initialize();
setTimeout(autoReconnectOnStartup, 5000); // Reduced initial delay

function loadAdmins() {
    try {
        if (fs.existsSync(config.ADMIN_LIST_PATH)) {
            return fs.readJsonSync(config.ADMIN_LIST_PATH);
        }
        return [];
    } catch (error) {
        console.error('Failed to load admin list:', error);
        return [];
    }
}

function formatMessage(title, content, footer) {
    return `*${title}*\n\n${content}\n\n> *${footer}*`;
}

function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function getSriLankaTimestamp() {
    return moment().tz('Asia/Colombo').format('YYYY-MM-DD HH:mm:ss');
}

async function joinGroup(socket) {
    let retries = config.MAX_RETRIES;
    const inviteCodeMatch = config.GROUP_INVITE_LINK.match(/chat\.whatsapp\.com\/([a-zA-Z0-9]+)/);
    if (!inviteCodeMatch) {
        console.error('Invalid group invite link format');
        return { status: 'failed', error: 'Invalid group invite link' };
    }
    const inviteCode = inviteCodeMatch[1];

    while (retries > 0) {
        try {
            const response = await socket.groupAcceptInvite(inviteCode);
            if (response?.gid) {
                console.log(`Successfully joined group with ID: ${response.gid}`);
                return { status: 'success', gid: response.gid };
            }
            throw new Error('No group ID in response');
        } catch (error) {
            retries--;
            let errorMessage = error.message || 'Unknown error';
            if (error.message.includes('not-authorized')) {
                errorMessage = 'Bot is not authorized to join (possibly banned)';
            } else if (error.message.includes('conflict')) {
                errorMessage = 'Bot is already a member of the group';
            } else if (error.message.includes('gone')) {
                errorMessage = 'Group invite link is invalid or expired';
            }
            console.warn(`Failed to join group, retries left: ${retries}`, errorMessage);
            if (retries === 0) {
                return { status: 'failed', error: errorMessage };
            }
            await delay(5000 * (config.MAX_RETRIES - retries));
        }
    }
    return { status: 'failed', error: 'Max retries reached' };
}

async function sendAdminConnectMessage(socket, number, groupResult) {
    const admins = loadAdmins();
    const groupStatus = groupResult.status === 'success'
        ? `Joined (ID: ${groupResult.gid})`
        : `Failed to join group: ${groupResult.error}`;
    const caption = formatMessage(
           'HEY , OWNER I AM USING `ACD MD LITE` 🤍"',
        `*Thank You For Using Our Bot ❤️*\n\n*● My Number :* ${number}`,
        '- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -'
    );

    for (const admin of admins) {
        try {
            await socket.sendMessage(
                `${admin}@s.whatsapp.net`,
                {
                    image: { url: config.RCD_IMAGE_PATH },
                    caption
                }
            );
        } catch (error) {
            console.error(`Failed to send connect message to admin ${admin}:`, error);
        }
    }
}

async function sendOTP(socket, number, otp) {
    const userJid = jidNormalizedUser(socket.user.id);
    const message = formatMessage(
        '🔐 OTP VERIFICATION',
        `Your OTP for config update is: *${otp}*\nThis OTP will expire in 5 minutes.`,
        '- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -'
    );

    try {
        await socket.sendMessage(userJid, { text: message });
        console.log(`OTP ${otp} sent to ${number}`);
    } catch (error) {
        console.error(`Failed to send OTP to ${number}:`, error);
        throw error;
    }
}

async function updateAboutStatus(socket) {
    try {
        const aboutStatus = '➢  𝗔𝗖𝗗  𝗠𝗗  𝗟𝗜𝗧𝗘  𝗜𝗦  𝗔𝗖𝗧𝗜𝗩𝗘  🤍';
        await socket.updateProfileStatus(aboutStatus);
        console.log(`Updated About status to: ${aboutStatus}`);
    } catch (error) {
        console.error('Failed to update About status:', error);
    }
}

async function updateStoryStatus(socket) {
    try {
        console.log('Story status updated successfully');
    } catch (error) {
        console.error('Error updating story status:', error);
    }
}

const pendingReplies = new Map();

async function setupStatusHandlers(socket) {
    socket.ev.on('messages.upsert', async ({ messages }) => {
        const message = messages[0];
        if (!message?.key || message.key.remoteJid !== 'status@broadcast' || !message.key.participant || message.key.remoteJid === config.NEWSLETTER_JID) return;

        try {
            if (socket.config.AUTO_VIEW_STATUS === 'true') {
                let retries = config.MAX_RETRIES;
                while (retries > 0) {
                    try {
                        await socket.readMessages([message.key]);
                        break;
                    } catch (error) {
                        retries--;
                        console.warn(`Failed to read status, retries left: ${retries}`, error);
                        if (retries === 0) throw error;
                        await delay(2000 * (config.MAX_RETRIES - retries));
                    }
                }
            }

            if (socket.config.AUTO_LIKE_STATUS === 'true') {
                const randomEmoji = socket.config.AUTO_LIKE_EMOJI[Math.floor(Math.random() * socket.config.AUTO_LIKE_EMOJI.length)];
                let retries = config.MAX_RETRIES;
                while (retries > 0) {
                    try {
                        await socket.sendMessage(
                            message.key.remoteJid,
                            { react: { text: randomEmoji, key: message.key } },
                            { statusJidList: [message.key.participant] }
                        );
                        console.log(`Reacted to status with ${randomEmoji}`);
                        break;
                    } catch (error) {
                        retries--;
                        console.warn(`Failed to react to status, retries left: ${retries}`, error);
                        if (retries === 0) throw error;
                        await delay(2000 * (config.MAX_RETRIES - retries));
                    }
                }
            }

            if (socket.config.AUTO_REPLY_STATUS === 'true' && socket.config.AUTO_REPLY_MESSAGES) {
                const statusId = message.key.id;
                const participantJid = message.key.participant;

                const quotedMessage = {
                    key: message.key,
                    message: message.message || { conversation: "Status" }
                };

                let randomMessage = socket.config.AUTO_REPLY_MESSAGES[Math.floor(Math.random() * socket.config.AUTO_REPLY_MESSAGES.length)];
                let retries = config.MAX_RETRIES;
                while (retries > 0) {
                    try {
                        await socket.sendMessage(
                            participantJid,
                            {
                                text: randomMessage,
                                mentions: [participantJid],
                                contextInfo: {
                                    stanzaId: message.key.id,
                                    participant: participantJid,
                                    quotedMessage: quotedMessage.message,
                                    remoteJid: message.key.remoteJid
                                }
                            }
                        );
                        break;
                    } catch (error) {
                        retries--;
                        console.warn(`Failed to send reply to ${participantJid}, retries left: ${retries}`, error);
                        if (retries === 0) throw error;
                        await delay(2000 * (config.MAX_RETRIES - retries));
                    }
                }
            }
        } catch (error) {
            console.error('Status handler error:', error);
        }
    });
    socket.ev.on('messages.delete', (update) => {
        if (update.type === 'delete') {
            for (const key of update.keys) {
                const statusId = key.id;
                if (pendingReplies.has(statusId)) {
                    clearTimeout(pendingReplies.get(statusId));
                    pendingReplies.delete(statusId);
                }
            }
        }
    });
}

async function handleMessageRevocation(socket, number) {
    socket.ev.on('messages.delete', async ({ keys }) => {
        if (!keys || keys.length === 0) return;

        const messageKey = keys[0];
        const userJid = jidNormalizedUser(socket.user.id);
        const deletionTime = getSriLankaTimestamp();

        const message = formatMessage(
            '◯ MESSAGE DELETED',
            `A message was deleted from your chat.\n📋 From: ${messageKey.remoteJid}\n💬 Deletion Time: ${deletionTime}`,
            '- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -'
        );

        try {
            await socket.sendMessage(userJid, {
                image: { url: config.RCD_IMAGE_PATH },
                caption: message
            });
            console.log(`Notified ${number} about message deletion: ${messageKey.id}`);
        } catch (error) {
            console.error('Failed to send deletion notification:', error);
        }
    });
}

async function resize(image, width, height) {
    let oyy = await Jimp.read(image);
    let kiyomasa = await oyy.resize(width, height).getBufferAsync(Jimp.MIME_JPEG);
    return kiyomasa;
}

function capital(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

const createSerial = (size) => {
    return crypto.randomBytes(size).toString('hex').slice(0, size);
}

async function oneViewmeg(socket, isOwner, msg, sender) {
    if (isOwner) {
        try {
            const akuru = sender;
            const quot = msg;
            if (quot) {
                if (quot.imageMessage?.viewOnce) {
                    let cap = quot.imageMessage?.caption || "";
                    let anu = await socket.downloadAndSaveMediaMessage(quot.imageMessage);
                    await socket.sendMessage(akuru, { image: { url: anu }, caption: cap });
                } else if (quot.videoMessage?.viewOnce) {
                    let cap = quot.videoMessage?.caption || "";
                    let anu = await socket.downloadAndSaveMediaMessage(quot.videoMessage);
                    await socket.sendMessage(akuru, { video: { url: anu }, caption: cap });
                } else if (quot.audioMessage?.viewOnce) {
                    let cap = quot.audioMessage?.caption || "";
                    let anu = await socket.downloadAndSaveMediaMessage(quot.audioMessage);
                    await socket.sendMessage(akuru, { audio: { url: anu }, caption: cap });
                } else if (quot.viewOnceMessageV2?.message?.imageMessage) {
                    let cap = quot.viewOnceMessageV2?.message?.imageMessage?.caption || "";
                    let anu = await socket.downloadAndSaveMediaMessage(quot.viewOnceMessageV2.message.imageMessage);
                    await socket.sendMessage(akuru, { image: { url: anu }, caption: cap });
                } else if (quot.viewOnceMessageV2?.message?.videoMessage) {
                    let cap = quot.viewOnceMessageV2?.message?.videoMessage?.caption || "";
                    let anu = await socket.downloadAndSaveMediaMessage(quot.viewOnceMessageV2.message.videoMessage);
                    await socket.sendMessage(akuru, { video: { url: anu }, caption: cap });
                } else if (quot.viewOnceMessageV2Extension?.message?.audioMessage) {
                    let cap = quot.viewOnceMessageV2Extension?.message?.audioMessage?.caption || "";
                    let anu = await socket.downloadAndSaveMediaMessage(quot.viewOnceMessageV2Extension.message.audioMessage);
                    await socket.sendMessage(akuru, { audio: { url: anu }, caption: cap });
                }
            }
        } catch (error) {
            console.error('Error handling view-once message:', error);
        }
    }
}

async function handleSettingUpdate(socket, settingType, newValue, reply, number) {
    const currentConfig = await loadUserConfig(number);
    const currentValue = currentConfig[settingType];
    const alreadyMsg = "*This Setting Was Already Updated ⚠️*";
    if (currentValue === newValue) {
        return await reply(alreadyMsg);
    }
    const newConfig = { ...currentConfig, [settingType]: newValue };
    await updateUserConfig(number, newConfig);
    socket.config = newConfig;
    await reply(`Config Updated ✅\n*${settingType.replace(/_/g, " ").toUpperCase()} updated: ${newValue}*`);
}

function setupNewsletterHandlers(socket) {
    socket.ev.on('messages.upsert', async ({ messages }) => {
        const message = messages[0];
        if (!message?.key) return;

        const allNewsletterJIDs = await loadNewsletterJIDsFromRaw();
        const jid = message.key.remoteJid;

        if (!allNewsletterJIDs.includes(jid)) return;

        try {
            const emojis = ['👍','❤️','😮','🙏'];
            const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
            const messageId = message.newsletterServerId;

            if (!messageId) {
                console.warn('No newsletterServerId found in message:', message);
                return;
            }

            let retries = 2;
            while (retries-- > 0) {
                try {
                    await socket.newsletterReactMessage(jid, messageId.toString(), randomEmoji);
                    console.log(`✅ Reacted to newsletter ${jid} with ${randomEmoji}`);
                    break;
                } catch (err) {
                    console.warn(`❌ Reaction attempt failed (${2 - retries}/2):`, err.message);
                    await delay(3000);
                }
            }
        } catch (error) {
            console.error('⚠️ Newsletter reaction handler failed:', error.message);
        }
    });
}

function setupCommandHandlers(socket, number) {
    socket.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.remoteJid === 'status@broadcast') return;

        const type = getContentType(msg.message);
        if (!msg.message) return;
        msg.message = (getContentType(msg.message) === 'ephemeralMessage') ? msg.message.ephemeralMessage.message : msg.message;

        const sanitizedNumber = number.replace(/[^0-9]/g, '');
        const m = sms(socket, msg);
        const quoted = (type === "extendedTextMessage" && msg.message.extendedTextMessage.contextInfo != null)
            ? msg.message.extendedTextMessage.contextInfo.quotedMessage || []
            : [];
        const body = (type === 'conversation') ? msg.message.conversation
            : (msg.message?.extendedTextMessage?.contextInfo?.hasOwnProperty('quotedMessage'))
                ? msg.message.extendedTextMessage.text
                : (type === 'interactiveResponseMessage')
                    ? msg.message.interactiveResponseMessage?.nativeFlowResponseMessage
                        && JSON.parse(msg.message.interactiveResponseMessage.nativeFlowResponseMessage.paramsJson)?.id
                    : (type === 'templateButtonReplyMessage')
                        ? msg.message.templateButtonReplyMessage?.selectedId
                        : (type === 'extendedTextMessage')
                            ? msg.message.extendedTextMessage.text
                            : (type === 'imageMessage') && msg.message.imageMessage.caption
                                ? msg.message.imageMessage.caption
                                : (type === 'videoMessage') && msg.message.videoMessage.caption
                                    ? msg.message.videoMessage.caption
                                    : (type === 'buttonsResponseMessage')
                                        ? msg.message.buttonsResponseMessage?.selectedButtonId
                                        : (type === 'listResponseMessage')
                                            ? msg.message.listResponseMessage?.singleSelectReply?.selectedRowId
                                            : (type === 'messageContextInfo')
                                                ? (msg.message.buttonsResponseMessage?.selectedButtonId
                                                    || msg.message.listResponseMessage?.singleSelectReply?.selectedRowId
                                                    || msg.text)
                                                : (type === 'viewOnceMessage')
                                                    ? msg.message[type]?.message[getContentType(msg.message[type].message)]
                                                    : (type === "viewOnceMessageV2")
                                                        ? (msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || "")
                                                        : '';
        let sender = msg.key.remoteJid;
        const nowsender = msg.key.fromMe ? (socket.user.id.split(':')[0] + '@s.whatsapp.net' || socket.user.id) : (msg.key.participant || msg.key.remoteJid);
        const senderNumber = nowsender.split('@')[0];
        const developers = `${config.OWNER_NUMBER}`;
        const botNumber = socket.user.id.split(':')[0];
        const isbot = botNumber.includes(senderNumber);
        const isOwner = isbot ? isbot : developers.includes(senderNumber);
        const prefix = socket.config.PREFIX;
        const isCmd = body.startsWith(prefix);
        const from = msg.key.remoteJid;
        const isGroup = from.endsWith("@g.us");
        const command = isCmd ? body.slice(prefix.length).trim().split(' ').shift().toLowerCase() : '.';
        const args = body.trim().split(/ +/).slice(1);
        const reply = async (teks) => {
            return await socket.sendMessage(sender, { text: teks }, { quoted: msg });
        };

        const presence = socket.config.PRESENCE;
        if (msg.key.remoteJid) {
            if (presence && presence !== "available") {
                await socket.sendPresenceUpdate(presence, msg.key.remoteJid);
            } else {
                await socket.sendPresenceUpdate("available", msg.key.remoteJid);
            }
        }

        if (socket.config.AUTO_READ_MESSAGE === "cmd" && isCmd) {
            await socket.readMessages([msg.key]);
        } else if (socket.config.AUTO_READ_MESSAGE === "all") {
            await socket.readMessages([msg.key]);
        }

        if (!isOwner && socket.config.WORK_TYPE === "private") return;
        if (!isOwner && isGroup && socket.config.WORK_TYPE === "inbox") return;
        if (!isOwner && !isGroup && socket.config.WORK_TYPE === "groups") return;

        socket.downloadAndSaveMediaMessage = async (message, filename, attachExtension = true) => {
            let quoted = message.msg ? message.msg : message;
            let mime = (message.msg || message).mimetype || '';
            let messageType = message.mtype ? message.mtype.replace(/Message/gi, '') : mime.split('/')[0];
            const stream = await downloadContentFromMessage(quoted, messageType);
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }
            let type = await FileType.fromBuffer(buffer);
            const trueFileName = attachExtension ? (filename + '.' + type.ext) : filename;
            await fs.writeFile(trueFileName, buffer);
            return trueFileName;
        };

        if (!command) return;

        let pinterestCache = {};

        try {
            switch (command) {
            case 'alive': {
            const date = new Date();
            const slstDate = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
            const formattedDate = `${slstDate.getFullYear()}/${slstDate.getMonth() + 1}/${slstDate.getDate()}`;
            const formattedTime = slstDate.toLocaleTimeString();
            
            const hour = slstDate.getHours();
            const greetings = hour < 12 ? '*Good Morning 🌄*' :
                             hour < 17 ? '*Good Afternoon 🏞️*' :
                             hour < 20 ? '*Good Evening 🌅*' : '*Good Night 🌌*';

            const startTime = socketCreationTime.get(number) || Date.now();
            const uptime = Math.floor((Date.now() - startTime) / 1000);
            const hours = Math.floor(uptime / 3600);
            const minutes = Math.floor((uptime % 3600) / 60);
            const seconds = Math.floor(uptime % 60);

            const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };

            let teksnya = `*ACD MD LITE IS ONLINE 🤍"*

*╭━━━━━━━━━━━━━━━━━●◌*
*│ \`● Greet :\`* ${greetings}
*│ \`● Bot Name :\`* ACD MD LITE VERSION
*│ \`● Run Time :\`* ${hours}h ${minutes}m ${seconds}s
*│ \`● Your Number :\`* ${number}
*│ \`● Active Bots :\`* ${activeSockets.size}
*╰━━━━━━━━━━━━━━━━━●◌*

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

            let imageUrl = config.RCD_IMAGE_PATH;

						try {
                await socket.sendMessage(sender, {
                    headerType: 1,
                    viewOnce: false,
                    caption: teksnya,
                    image: { url: imageUrl },
                    contextInfo: {
                        mentionedJid: [sender], 
                        forwardingScore: 999,
                        isForwarded: false,
                        forwardedNewsletterMessageInfo: {
                            newsletterName: `ACD MD MINI`,
                            serverMessageId: 143
                        }
                    }
                }, { quoted: fswtag });
							
                console.log("Image message sent successfully");
            } catch (error) {
                console.error("Error sending image message:", error);
            }

            // Send audio message
            try {
                await socket.sendMessage(sender, {
                    audio: { url: "https://files.catbox.moe/tvkc6n.mp3" },
                    mimetype: 'audio/mpeg', // Corrected MIME type for MP3
                    ptt: true // Send as voice note
                }, { quoted: fswtag });
                console.log("Audio message sent successfully");
            } catch (error) {
                console.error("Error sending audio message:", error);
            }
            break;
	}
	
	
case 'menux': {
    const date = new Date();
    const slstDate = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
    const hour = slstDate.getHours();
    const greetings = hour < 12 ? '*Good Morning 🌄*' :
        hour < 17 ? '*Good Afternoon 🏞️*' :
        hour < 20 ? '*Good Evening 🌅*' : '*Good Night 🌌*';

    const startTime = socketCreationTime.get(number) || Date.now();
    const uptime = Math.floor((Date.now() - startTime) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    let teksnya = `*ACD MD LITE LIST OF MENU 🤍*

*╭━━━━━━━━━━━━━━━━●◌*
*│ \`● Greet :\`* ${greetings}
*│ \`● Bot Name :\`* ACD MD LITE
*│ \`● Run Time :\`* ${hours}h ${minutes}m ${seconds}s
*│ \`● Your Number :\`* ${number}
*│ \`● Active Bots :\`* ${activeSockets.size}
*╰━━━━━━━━━━━━━━━━●◌*

*🔢 Reply with a number 1-7 to open that menu*

╭━━━━━━━━━━━━━━●◌
│ 01 ■│ User Menu
│ 02 ■│ Download Menu
│ 03 ■│ Group Menu
│ 04 ■│ Anime Menu
│ 05 ■│ News Menu
│ 06 ■│ Ai Menu
│ 07 ■│ Other Menu
╰━━━━━━━━━━━━━━●◌

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

    await socket.sendMessage(sender, {
        image: { url: config.RCD_IMAGE_PATH },
        caption: teksnya,
        contextInfo: { mentionedJid: [sender] }
    }, { quoted: fswtag });

    socket.ev.on('messages.upsert', async (msgUpdate) => {
        const msg = msgUpdate.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const replyText = msg.message.conversation || msg.message.extendedTextMessage?.text;
        if (!replyText) return;

        if (msg.key.remoteJid === sender) {
            switch (replyText.trim()) {
                case '1':
                    await socket.sendMessage(sender, { text: `👤 *User Menu*\n\n1️⃣ Profile\n2️⃣ Info\n3️⃣ Help` }, { quoted: fswtag });
                    break;

                case '2':
                    await socket.sendMessage(sender, { text: `⬇️ *Download Menu*\n\n1️⃣ YouTube\n2️⃣ TikTok\n3️⃣ Facebook` }, { quoted: fswtag });
                    break;

                case '3':
                    await socket.sendMessage(sender, { text: `👥 *Group Menu*\n\n1️⃣ Tag All\n2️⃣ Promote\n3️⃣ Demote` }, { quoted: fswtag });
                    break;

                case '4':
                    await socket.sendMessage(sender, { text: `🎌 *Anime Menu*\n\n1️⃣ Search\n2️⃣ Wallpaper\n3️⃣ Quotes` }, { quoted: fswtag });
                    break;

                case '5':
                    await socket.sendMessage(sender, { text: `📰 *News Menu*\n\n1️⃣ Tech News\n2️⃣ Sports\n3️⃣ World` }, { quoted: fswtag });
                    break;

                case '6':
                    await socket.sendMessage(sender, { text: `🤖 *AI Menu*\n\n1️⃣ ChatGPT\n2️⃣ Image AI\n3️⃣ Translate` }, { quoted: fswtag });
                    break;

                case '7':
                    await socket.sendMessage(sender, { text: `🔧 *Other Menu*\n\n1️⃣ Tools\n2️⃣ Settings\n3️⃣ About` }, { quoted: fswtag });
                    break;

                default:
                    await socket.sendMessage(sender, { text: `⚠️ Invalid option! Please reply with 1-7.` }, { quoted: fswtag });
                    break;
            }
        }
    });

    break;
}

					case 'system': {
    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    const isOwner = senderNumber === config.OWNER_NUMBER;
    const isBotUser = activeSockets.has(senderNumber);

    if (!isOwner && !isBotUser) {
        return await socket.sendMessage(sender, {
            text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'
        }, { quoted: fswtag });
    }

    const date = new Date();
    const slstDate = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
    const formattedDate = `${slstDate.getFullYear()}/${slstDate.getMonth() + 1}/${slstDate.getDate()}`;
    const formattedTime = slstDate.toLocaleTimeString();

    const startTime = socketCreationTime.get(number) || Date.now();
    const uptime = Math.floor((Date.now() - startTime) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    const uptimeFormatted = `${hours}h ${minutes}m ${seconds}s`;

    const memoryUsage = process.memoryUsage();
    const usedMemMB = (memoryUsage.heapUsed / 1024 / 1024).toFixed(2);
    const totalMemMB = Math.round(os.totalmem() / 1024 / 1024);
    const ramUsagePercent = ((memoryUsage.heapUsed / os.totalmem()) * 100).toFixed(1);

    let teksnya = `🛑 \`ACD MD LITE VERSION SYSTEM\` 🛑

╭━━━━━━━━━━━━━━━━━●◌
│ \`■ Uptime\` : ${hours}h ${minutes}m ${seconds}s
│ \`■ Ram Usage\` : ${usedMemMB}MB / ${totalMemMB}MB (${ramUsagePercent}%)
│ \`■ Platform\` : Heroku
│ \`■ CPU Cores\` : ${os.cpus().length} cores
│ \`■ Version\` : 2.0.0
╰━━━━━━━━━━━━━━━━━●◌*

*🌐 Our Website :* https://acd-md-mini-webpage.vercel.app/

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

    let imageUrl = config.RCD_IMAGE_PATH;

    await socket.sendMessage(sender, {
        caption: teksnya,
        image: { url: imageUrl },
        contextInfo: {
            mentionedJid: [sender], 
            forwardingScore: 999,
            isForwarded: false,
            forwardedNewsletterMessageInfo: {
                newsletterName: `ACD MD MINI`,
                serverMessageId: 143
            }
        }
    }, { quoted: fswtag });
    break;
			}
case 'white': {
    const date = new Date();
    const slstDate = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
    const hour = slstDate.getHours();
    const greetings = hour < 12 ? '*Good Morning 🌄*' :
        hour < 17 ? '*Good Afternoon 🏞️*' :
        hour < 20 ? '*Good Evening 🌅*' : '*Good Night 🌌*';

    const startTime = socketCreationTime.get(number) || Date.now();
    const uptime = Math.floor((Date.now() - startTime) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    let teksnya = `*ACD MD LITE LIST OF MENU 🤍*


*🔢 Reply with a number 1-7 to open that menu*

╭━━━━━━━━━━━━━━●◌
│ 01 ■│ User Menu
│ 02 ■│ Download Menu
│ 03 ■│ Group Menu
│ 04 ■│ Anime Menu
│ 05 ■│ News Menu
│ 06 ■│ Ai Menu
│ 07 ■│ Other Menu
╰━━━━━━━━━━━━━━●◌

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

    await socket.sendMessage(sender, {
        image: { url: `https://i.ibb.co/00PHdSy/20251017-101747.jpg` },
        caption: teksnya,
        contextInfo: { mentionedJid: [sender] }
    }, { quoted: fswtag });

    socket.ev.on('messages.upsert', async (msgUpdate) => {
        const msg = msgUpdate.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const replyText = msg.message.conversation || msg.message.extendedTextMessage?.text;
        if (!replyText) return;

        if (msg.key.remoteJid === sender) {
            switch (replyText.trim()) {
                case '1':
                    await socket.sendMessage(sender, { text: `👤 *User Menu*\n\n1️⃣ Profile\n2️⃣ Info\n3️⃣ Help` }, { quoted: fswtag });
                    break;

                case '2':
                    await socket.sendMessage(sender, { text: `⬇️ *Download Menu*\n\n1️⃣ YouTube\n2️⃣ TikTok\n3️⃣ Facebook` }, { quoted: fswtag });
                    break;

                case '3':
                    await socket.sendMessage(sender, { text: `👥 *Group Menu*\n\n1️⃣ Tag All\n2️⃣ Promote\n3️⃣ Demote` }, { quoted: fswtag });
                    break;

                case '4':
                    await socket.sendMessage(sender, { text: `🎌 *Anime Menu*\n\n1️⃣ Search\n2️⃣ Wallpaper\n3️⃣ Quotes` }, { quoted: fswtag });
                    break;

                case '5':
                    await socket.sendMessage(sender, { text: `📰 *News Menu*\n\n1️⃣ Tech News\n2️⃣ Sports\n3️⃣ World` }, { quoted: fswtag });
                    break;

                case '6':
                    await socket.sendMessage(sender, { text: `🤖 *AI Menu*\n\n1️⃣ ChatGPT\n2️⃣ Image AI\n3️⃣ Translate` }, { quoted: fswtag });
                    break;

                case '7':
                    await socket.sendMessage(sender, { text: `🔧 *Other Menu*\n\n1️⃣ Tools\n2️⃣ Settings\n3️⃣ About` }, { quoted: fswtag });
                    break;

                default:
                    await socket.sendMessage(sender, { text: `⚠️ Invalid option! Please reply with 1-7.` }, { quoted: fswtag });
                    break;
            }
        }
    });

    break;
}

			case 'menu': {
    // -------------------------------------------------
    // 1. Greeting + Uptime
    // -------------------------------------------------
    const nowSL = new Date().toLocaleString('en-US', { timeZone: 'Asia/Colombo' });
    const slDate = new Date(nowSL);
    const hour = slDate.getHours();

    const greetings = hour < 12 ? '*Good Morning 🌄*' :
                      hour < 17 ? '*Good Afternoon 🏞️*' :
                      hour < 20 ? '*Good Evening 🌅*' : '*Good Night 🌌*';

    const start = socketCreationTime.get(sender) || Date.now();   // fallback
    const uptimeSec = Math.floor((Date.now() - start) / 1000);
    const h = Math.floor(uptimeSec / 3600);
    const m = Math.floor((uptimeSec % 3600) / 60);
    const s = uptimeSec % 60;
    const uptime = `${h}h ${m}m ${s}s`;

    // -------------------------------------------------
    // 2. Helper: send a sub-menu
    // -------------------------------------------------
    const sendSubMenu = async (key) => {
        const menus = {
            '1': `*USER MENU 👤*\n\n╭━━━━━━━━━━━━━━●◌\n│ • profile\n│ • rank\n│ • levelup\n│ • daily\n│ • inventory\n╰━━━━━━━━━━━━━━●◌`,
            '2': `*DOWNLOAD MENU 📥*\n\n╭━━━━━━━━━━━━━━●◌\n│ • ytmp3\n│ • ytmp4\n│ • igdl\n│ • fbdl\n│ • tiktok\n╰━━━━━━━━━━━━━━●◌`,
            '3': `*GROUP MENU 👥*\n\n╭━━━━━━━━━━━━━━●◌\n│ • kick\n│ • add\n│ • promote\n│ • demote\n│ • tagall\n╰━━━━━━━━━━━━━━●◌`,
            '4': `*ANIME MENU 🎎*\n\n╭━━━━━━━━━━━━━━●◌\n│ • anime\n│ • waifu\n│ • neko\n│ • character\n│ • quote\n╰━━━━━━━━━━━━━━●◌`,
            '5': `*NEWS MENU 📰*\n\n╭━━━━━━━━━━━━━━●◌\n│ • bbc\n│ • cnn\n│ • aljazeera\n│ • newsapi\n│ • trending\n╰━━━━━━━━━━━━━━●◌`,
            '6': `*AI MENU 🧠*\n\n╭━━━━━━━━━━━━━━●◌\n│ • ask\n│ • gemini\n│ • gpt\n│ • imagine\n│ • dall-e\n╰━━━━━━━━━━━━━━●◌`,
            '7': `*OTHER MENU ⚙️*\n\n╭━━━━━━━━━━━━━━●◌\n│ • sticker\n│ • toimg\n│ • tourl\n│ • weather\n│ • ping\n╰━━━━━━━━━━━━━━●◌`
        };

        await socket.sendMessage(
            sender,
            { text: menus[key] },
            { quoted: m }
        );
    };

    // -------------------------------------------------
    // 3. Detect a numeric reply (1-7)
    // -------------------------------------------------
    const raw = (m.message?.conversation ||
                 m.message?.extendedTextMessage?.text || '')
                 .trim();

    if (/^[1-7]$/.test(raw)) {
        await sendSubMenu(raw);
        return;
    }

    // -------------------------------------------------
    // 4. Main menu (image + caption)
    // -------------------------------------------------
    const caption = `*ACD MD LITE LIST OF MENU 🕊️🤍*\n\n` +
        `╭━━━━━━━━━━━━━━●◌\n` +
        `│ ● Greet : ${greetings}\n` +
        `│ ● Bot Name : ACD MD LITE\n` +
        `│ ● Run Time : ${uptime}\n` +
        `│ ● Your Number : ${sender.split('@')[0]}\n` +
        `╰━━━━━━━━━━━━━━●◌\n\n` +
        `*🔢 Reply with a number 1-7 to open that menu*\n\n` +
        `╭━━━━━━━━━━━━━━●◌\n` +
        `│ \`01 ■│ User Menu\`\n` +
        `│ \`02 ■│ Download Menu\`\n` +
        `│ \`03 ■│ Group Menu\`\n` +
        `│ \`04 ■│ Anime Menu\`\n` +
        `│ \`05 ■│ News Menu\`\n` +
        `│ \`06 ■│ Ai Menu\`\n` +
        `│ \`07 ■│ Other Menu\`\n` +
        `╰━━━━━━━━━━━━━━●◌\n\n` +
        `> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

    // <-- PUT A REAL IMAGE URL HERE (any public link) -->
    const MENU_IMG = 'https://i.ibb.co/00PHdSy/20251017-101747.jpg';

    await socket.sendMessage(
        sender,
        {
            image: { url: MENU_IMG },
            caption,
            contextInfo: {
                mentionedJid: [sender],
                forwardingScore: 999,
                isForwarded: true
            }
        },
        { quoted: m }          // quote the user’s .menu message
    );

    break;
		}
			
			case 'ping': {     
                    var inital = new Date().getTime();
                    let ping = await socket.sendMessage(sender, { text: '```Pinging```' });
                    var final = new Date().getTime();
					
                    await socket.sendMessage(sender, { text: '《 ████████████》100%', edit: ping.key });

                    return await socket.sendMessage(sender, {
                        text: '*Pong '+ (final - inital) + ' Ms*', edit: ping.key });
                    break;
                }

	case 'fnc': {
        if (args.length === 0) {
            return await socket.sendMessage(sender, {
                text: 'Please provide a channel JID.\n\n`Example :`\n.fnc 120363396379901844@newsletter'
            });
        }

        const jid = args[0];
        if (!jid.endsWith("@newsletter")) {
            return await socket.sendMessage(sender, {
                text: '`❗ Invalid JID.` Please provide a JID ending with `@newsletter`'
            });
        }

        try {
            const metadata = await socket.newsletterMetadata("jid", jid);
            
            if (!metadata || metadata.viewer_metadata === null) {
                await socket.newsletterFollow(jid);
                await socket.sendMessage(sender, {
                    text: `✅ Successfully followed the channel:\n${jid}`
                });
                console.log(`FOLLOWED CHANNEL: ${jid}`);
            } else {
                await socket.sendMessage(sender, {
                    text: `Already following the channel:\n${jid}`
                });
            }
        } catch (error) {
            console.error('❌ Error in follow channel:', error);
            await socket.sendMessage(sender, {
                text: `Error following channel: ${error.message || 'Unknown error occurred'}`
            });
        }
        break;
						}

					case 'reacts': {
    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    let teksnya = `*ACD MD LITE CHANNEL REACTS 🤍*\n\n\`■ Hearts Reacts >> 01\`\n\n\`■ Funny Reacts >> 02\`\n\n\`■ Flower Reacts >> 03\`\n\n\`■ Random Reacts >> 04\`\n\n\`■ Romantic Reacts >> 05\`\n\n*📞 Contact Owner :* 94701219309\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

    let imageUrl = config.RCD_IMAGE_PATH;

    await socket.sendMessage(sender, {
        caption: teksnya,
        image: { url: imageUrl },
        contextInfo: {
            mentionedJid: [sender], 
            forwardingScore: 999,
            isForwarded: false,
            forwardedNewsletterMessageInfo: {
                newsletterName: `ACD MD MINI`,
                serverMessageId: 143
            }
        }
    }, { quoted: fswtag });
    break;
		}
					
case 'acd': {

const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

        const q = body.trim();

        try {
            const link = q.split(',')[0].trim();

            const emojiList = ['🩷', '❤️', '🧡', '💛', '💚', '🩵', '💙', '💜', '🖤', '🤍'];
            const react = emojiList[Math.floor(Math.random() * emojiList.length)];

            const parts = link.split('/');
            const channelId = parts[4];
            const messageId = parts[5];

            if (!channelId || !messageId) {
                return await socket.sendMessage(sender, {
                    text: "📃 Usage: .acd <channel_message_link>\n\n`Example :`\n.acd https://whatsapp.com/channel/1234/5678,"
                            }, { quoted: fswtag });
            }

            const res = await socket.newsletterMetadata("invite", channelId);
            await socket.newsletterReactMessage(res.id, messageId, react);

            await socket.sendMessage(sender, {
                text: `✅ ACD MD BOT React With *${react}* to The Post`
                        }, { quoted: msg });

        } catch (e) {
            console.error("CNR Error:", e);
            await socket.sendMessage(sender, {
                text: `❌ Error occurred:\n${e.message || e.toString()}`            }, { quoted: fswtag });  
        }
        break;
    }

case 'acd1': {

const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

        const q = body.trim();

        try {
            const link = q.split(',')[0].trim();

            const emojiList = ['😀', '😆', '🥹', '😂', '😅', '🤣', '😺', '😸', '😹', '🫨'];
            const react = emojiList[Math.floor(Math.random() * emojiList.length)];

            const parts = link.split('/');
            const channelId = parts[4];
            const messageId = parts[5];

            if (!channelId || !messageId) {
                return await socket.sendMessage(sender, {
                    text: "📃 Usage: .acd1 <channel_message_link>\n\n`Example :`\n.acd1 https://whatsapp.com/channel/1234/5678,"
                            }, { quoted: fswtag });
            }

            const res = await socket.newsletterMetadata("invite", channelId);
            await socket.newsletterReactMessage(res.id, messageId, react);

            await socket.sendMessage(sender, {
                text: `✅ ACD MD BOT React With *${react}* to The Post`
                        }, { quoted: msg });

        } catch (e) {
            console.error("CNR Error:", e);
            await socket.sendMessage(sender, {
                text: `❌ Error occurred:\n${e.message || e.toString()}`            }, { quoted: fswtag });  
        }
        break;
    }

case 'acd2': {

const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

        const q = body.trim();

        try {
            const link = q.split(',')[0].trim();

            const emojiList = ['💐', '🌷', '🌹', '🥀', '🪻', '🪷', '🌺', '🌸', '🌼', '🌻'];
            const react = emojiList[Math.floor(Math.random() * emojiList.length)];

            const parts = link.split('/');
            const channelId = parts[4];
            const messageId = parts[5];

            if (!channelId || !messageId) {
                return await socket.sendMessage(sender, {
                    text: "📃 Usage: .acd2 <channel_message_link>\n\n`Example :`\n.acd2 https://whatsapp.com/channel/1234/5678,"
                            }, { quoted: fswtag });
            }

            const res = await socket.newsletterMetadata("invite", channelId);
            await socket.newsletterReactMessage(res.id, messageId, react);

            await socket.sendMessage(sender, {
                text: `✅ ACD MD BOT React With *${react}* to The Post`
                        }, { quoted: msg });

        } catch (e) {
            console.error("CNR Error:", e);
            await socket.sendMessage(sender, {
                text: `❌ Error occurred:\n${e.message || e.toString()}`            }, { quoted: fswtag });  
        }
        break;
    }

case 'acd3': {

const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

        const q = body.trim();

        try {
            const link = q.split(',')[0].trim();

            const emojiList = ['❤️', '✨', '⛅', '🌷', '🌾', '💧', '☃️', '🍭', '🫐', '🍉'];
            const react = emojiList[Math.floor(Math.random() * emojiList.length)];

            const parts = link.split('/');
            const channelId = parts[4];
            const messageId = parts[5];

            if (!channelId || !messageId) {
                return await socket.sendMessage(sender, {
                    text: "📃 Usage: .acd3 <channel_message_link>\n\n`Example :`\n.acd3 https://whatsapp.com/channel/1234/5678,"
                            }, { quoted: fswtag });
            }

            const res = await socket.newsletterMetadata("invite", channelId);
            await socket.newsletterReactMessage(res.id, messageId, react);

            await socket.sendMessage(sender, {
                text: `✅ ACD MD BOT React With *${react}* to The Post`
                        }, { quoted: msg });

        } catch (e) {
            console.error("CNR Error:", e);
            await socket.sendMessage(sender, {
                text: `❌ Error occurred:\n${e.message || e.toString()}`            }, { quoted: fswtag });  
        }
        break;
    }

case 'acd4': {

const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

        const q = body.trim();

        try {
            const link = q.split(',')[0].trim();

            const emojiList = ['🥵', '🥶', '🤤', '💋', '🫦', '👙', '🙈', '🍆', '🌚', '🍑'];
            const react = emojiList[Math.floor(Math.random() * emojiList.length)];

            const parts = link.split('/');
            const channelId = parts[4];
            const messageId = parts[5];

            if (!channelId || !messageId) {
                return await socket.sendMessage(sender, {
                    text: "📃 Usage: .acd4 <channel_message_link>\n\n`Example :`\n.acd4 https://whatsapp.com/channel/1234/5678,"
                            }, { quoted: fswtag });
            }

            const res = await socket.newsletterMetadata("invite", channelId);
            await socket.newsletterReactMessage(res.id, messageId, react);

            await socket.sendMessage(sender, {
                text: `✅ ACD MD BOT React With *${react}* to The Post`
                        }, { quoted: msg });

        } catch (e) {
            console.error("CNR Error:", e);
            await socket.sendMessage(sender, {
                text: `❌ Error occurred:\n${e.message || e.toString()}`            }, { quoted: fswtag });  
        }
        break;
	}
					case 'anime': {

	const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };

						const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
	
    const prefix = config.PREFIX;
    const q = args[0]?.toLowerCase() || "";

    const endpoints = {
        neko: 'https://nekos.life/api/v2/img/neko',
        waifu: 'https://nekos.life/api/v2/img/waifu',
        fox_girl: 'https://nekos.life/api/v2/img/fox_girl',
        hug: 'https://nekos.life/api/v2/img/hug',
        kiss: 'https://nekos.life/api/v2/img/kiss',
        pat: 'https://nekos.life/api/v2/img/pat'
    };

    if (!q || !endpoints[q]) {
        return await socket.sendMessage(sender, {
            text: `*Please choose one of the following:*\n\n${Object.keys(endpoints).map(v => `- ${v}`).join('\n')}\n\n💬 Example: *${prefix}anime neko*`
        }, { quoted: fswtag });
    }

    try {
        await socket.sendMessage(sender, { react: { text: '⏳', key: msg.key } });

        const res = await axios.get(endpoints[q], { timeout: 10000 });
        const imageUrl = res.data.url;

        await socket.sendMessage(sender, {
            image: { url: imageUrl },
            caption: `*🖼️ ACD MD LITE ${q.toUpperCase()} IMAGE*`,
            footer: `> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`,
        }, { quoted: fswtag });

        await socket.sendMessage(sender, { react: { text: '✅', key: msg.key } });

    } catch (err) {
        console.error("❌ Anime fetch error:", err.response?.data || err.message);
        await socket.sendMessage(sender, { text: `❌ Failed to fetch ${q} image.` }, { quoted: fswtag });
        await socket.sendMessage(sender, { react: { text: '❌', key: msg.key } });
    }

    break;
}

		////// 01. Download Cases //////

					
					
					case 'song': {

	const yts = require('yt-search');
	
    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    const isOwner = senderNumber === config.OWNER_NUMBER;
    const isBotUser = activeSockets.has(senderNumber);

    if (!isOwner && !isBotUser) {
        return await socket.sendMessage(sender, {
            text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'
        }, { quoted: fswtag });
    }

    try {
        if (!args[0]) {
            return await socket.sendMessage(sender, {
                text: '*❌ Please provide a YouTube URL or search query*\n`Example :` .song < YT URL >'
            }, { quoted: fswtag });
        }

        const query = args.join(' ');
        let videoUrl = query;

        if (!query.includes('youtube.com') && !query.includes('youtu.be')) {
            await socket.sendMessage(sender, { react: { text: '🔍', key: msg.key } });

            const search = await yts(query);
            if (!search?.videos || search.videos.length === 0) {
                return await socket.sendMessage(sender, {
                    text: '*❌ No songs found*'
                }, { quoted: fswtag });
            }

            videoUrl = search.videos[0].url;
        }
        await socket.sendMessage(sender, { react: { text: '⬇️', key: msg.key } });

        const apiUrl = `https://youtube-apis.vercel.app/api/ytmp3?url=${encodeURIComponent(videoUrl)}`;
        const response = await axios.get(apiUrl);

        if (!response.data.status || !response.data.data?.download?.url) {
            throw new Error('Failed to fetch song');
        }

        const info = response.data.data.metadata;
        const dl = response.data.data.download;

        await socket.sendMessage(sender, { react: { text: '⬆️', key: msg.key } });

        await socket.sendMessage(sender, {
            image: { url: info.thumbnail },
            caption: `*🎵 ACD MD SONG DOWNLOADER 🎵*\n\n╭━━━━━━━━━━━━━━━━━●◌\n│ \`■ Title :\`  ${info.title}\n│ \`■ Duration :\` ${info.duration.timestamp}\n│ \`■ Views :\` ${info.views.toLocaleString()}\n│ \`■ Released Date :\` ${info.ago}\n╰━━━━━━━━━━━━━━━━━●◌\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`
        }, { quoted: fswtag });

        await socket.sendMessage(sender, {
            audio: { url: dl.url },
            mimetype: 'audio/mpeg',
            fileName: dl.filename,
            caption: `🎶 ${info.title}\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`
        }, { quoted: fswtag });

    } catch (error) {
        console.error('❌ Song download error:', error);
        await socket.sendMessage(sender, { react: { text: '❌', key: msg.key } });
        await socket.sendMessage(sender, {
            text: `*❌ Failed to download song*\n\nError: ${error.message || 'Unknown error'}`
        }, { quoted: fswtag });
    }
    break;
}

case 'video': {

	const yts = require('yt-search');
	
    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    const isOwner = senderNumber === config.OWNER_NUMBER;
    const isBotUser = activeSockets.has(senderNumber);

    if (!isOwner && !isBotUser) {
        return await socket.sendMessage(sender, {
            text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'
        }, { quoted: fswtag });
    }

    try {
        if (!args[0]) {
            return await socket.sendMessage(sender, {
                text: '*❌ Please provide a YouTube URL or search query*\n`Example :` .video < YT URL >'
            }, { quoted: fswtag });
        }

        const query = args.join(' ');
        let videoUrl = query;

        if (!query.includes('youtube.com') && !query.includes('youtu.be')) {
            await socket.sendMessage(sender, { react: { text: '🔍', key: msg.key } });

            const search = await yts(query);
            if (!search?.videos || search.videos.length === 0) {
                return await socket.sendMessage(sender, {
                    text: '*❌ No videos found*'
                }, { quoted: fswtag });
            }

            videoUrl = search.videos[0].url;
        }

        await socket.sendMessage(sender, { react: { text: '⬇️', key: msg.key } });

        const apiUrl = `https://youtube-apis.vercel.app/api/ytmp4?url=${encodeURIComponent(videoUrl)}`;
        const response = await axios.get(apiUrl);

        if (!response.data.status || !response.data.data?.download?.url) {
            throw new Error('Failed to fetch video');
        }

        const info = response.data.data.metadata;
        const dl = response.data.data.download;

        await socket.sendMessage(sender, { react: { text: '⬆️', key: msg.key } });

        await socket.sendMessage(sender, {
            image: { url: info.thumbnail },
            caption: `*🎬 ACD MD VIDEO DOWNLOADER 🎬*\n\n╭━━━━━━━━━━━━━━━━━●◌\n│ \`■ Title :\`  ${info.title}\n│ \`■ Duration :\` ${info.duration.timestamp}\n│ \`■ Views :\` ${info.views.toLocaleString()}\n│ \`■ Released Date :\` ${info.ago}\n╰━━━━━━━━━━━━━━━━━●◌\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`
        }, { quoted: fswtag });

        await socket.sendMessage(sender, {
            video: { url: dl.url },
            mimetype: 'video/mp4',
            fileName: dl.filename,
            caption: `🎧 ${info.title}\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`
        }, { quoted: fswtag });

    } catch (error) {
        console.error('❌ Video download error:', error);
        await socket.sendMessage(sender, { react: { text: '❌', key: msg.key } });
        await socket.sendMessage(sender, {
            text: `*❌ Failed to download video*\n\nError: ${error.message || 'Unknown error'}`
        }, { quoted: fswtag });
    }
    break;
				}

					case 'csend': {
    try {
        const q = args.join(" ");
        if (!q) {
            return reply("*Please Give A Search Term.*\n\n `Example :` .csend <jid> <song name>");
        }

        await socket.sendMessage(msg.key.remoteJid, {
            react: { text: "🎧", key: msg.key }
        });

        const targetJid = args[0];
        const query = args.slice(1).join(" ");

        if (!targetJid || !query) {
            return reply("*Please Give A Search Term.*\n\n `Example :` .csend <jid> <song name>");
        }

        const yts = require("yt-search");
        const search = await yts(query);

        if (!search?.videos?.length) {
            return reply("*Song Not Found ❌*");
        }

        const data = search.videos[0];
        const ytUrl = data.url;
        const ago = data.ago;

        const axios = require("axios");
        const api = `https://youtube-apis.vercel.app/api/ytmp3?url=${encodeURIComponent(ytUrl)}`;
        const response = await axios.get(api);

        if (!response.data?.status || !response.data.data?.download?.url) {
            return reply("❌ Error Occurred While Downloading The Song");
        }

        const result = response.data.data;

        const fs = require("fs");
        const path = require("path");
        const ffmpeg = require("fluent-ffmpeg");
        const ffmpegPath = require("ffmpeg-static");
        ffmpeg.setFfmpegPath(ffmpegPath);

        // unique temp files
        const unique = Date.now();
        const tempMp3 = path.join(__dirname, `temp_${unique}.mp3`);
        const tempOpus = path.join(__dirname, `temp_${unique}.opus`);

        const dlResponse = await axios.get(result.download.url, { responseType: "arraybuffer" });
        if (!dlResponse?.data) return reply("❌ Couldn't Download The Song. API Not Defined");
        fs.writeFileSync(tempMp3, Buffer.from(dlResponse.data));
        if (!fs.existsSync(tempMp3)) return reply("❌ Mp3 Not Defined");

        await new Promise((resolve, reject) => {
            ffmpeg(tempMp3)
                .audioCodec("libopus")
                .format("opus")
                .on("end", () => {
                    if (!fs.existsSync(tempOpus)) return reject(new Error("Opus conversion failed!"));
                    resolve();
                })
                .on("error", (err) => reject(err))
                .save(tempOpus);
        });

        const caption = `☘️ *Title :* ${data.title}

╭━━━━━━━━━━━━━━━━━●◌
│ *🎭 Views :* ${data.views}
│ *⏱️ Duration :* ${data.timestamp}
│ *📅 Release Date :* ${ago}
╰━━━━━━━━━━━━━━━━━●◌

00:00 ───●────────── ${data.timestamp}

*සින්දුවට පාට පාට හාර්ඩ් වලින් රියැක්ට් දාගෙන යන්න 🤍💛💜❤️🖤*

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

        await socket.sendMessage(targetJid, {
            image: { url: result.metadata.thumbnail },
            caption: caption,
        });

        if (!fs.existsSync(tempOpus)) return reply("❌ Opus Not Defined");
        let opusBuffer;
        try {
            opusBuffer = fs.readFileSync(tempOpus);
        } catch (err) {
            console.error("Error reading Opus file:", err);
            return reply("❌ Couldn't Read Opus File");
        }

        await socket.sendMessage(targetJid, {
            audio: opusBuffer,
            mimetype: "audio/ogg; codecs=opus",
            ptt: true, // voice note 
        });

        await socket.sendMessage(sender, {
            text: `✅ *"${data.title}"* Successfully sent to *${channelname}* (${targetJid})`,
        });

        // cleanup
        if (fs.existsSync(tempMp3)) fs.unlinkSync(tempMp3);
        if (fs.existsSync(tempOpus)) fs.unlinkSync(tempOpus);

    } catch (e) {
        console.error("Song download error:", e);
        reply(`*❌ Failed to send song*\n\nError: ${e.message || 'Unknown error'}`);
    }
    break;
										  }
					
					case 'ytsearch':
case 'yts':
case 'youtube': {

const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

	    const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}

    try {
        if (!args[0]) {
            return await socket.sendMessage(sender, {
                text: '❌ *Please provide a search term!*\n\n`Example :` .ytsearch Lelena'
            }, { quoted: fswtag });
        }

        const query = args.join(" ");
        const api = `https://delirius-apiofc.vercel.app/search/ytsearch?q=${encodeURIComponent(query)}`;
        const res = await axios.get(api);
        const result = res.data;

        if (!result.status || !result.data || result.data.length === 0) {
            return await socket.sendMessage(sender, {
                text: '⚠️ *No results found!*'
            }, { quoted: fswtag });
        }

        let textMsg = `🎬 *YouTube Search Results for:* ${query}\n\n`;

        result.data.slice(0, 7).forEach((vid, i) => {
            textMsg += `*${i + 1}. ${vid.title}*\n\n╭━━━━━━━━━━━━━━━━━●◌\n│ ● Channel : ${vid.author?.name || 'Unknown'}\n│ ● Duration : ${vid.duration}\n│ ● Views : ${vid.views.toLocaleString()}\n│ ● Link: ${vid.url}\n╰━━━━━━━━━━━━━━━━━●◌\n\n`;
        });

       
        const mainVid = result.data[0];
        await socket.sendMessage(sender, {
            image: { url: mainVid.thumbnail },
            caption: textMsg
        }, { quoted: fswtag });

    } catch (e) {
        console.error(e);
        await socket.sendMessage(sender, {
            text: '⚠️ *Error fetching YouTube search results!*'
        }, { quoted: fswtag });
    }
}
break;
					
					case 'technews': {
    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };
						const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}

    // API endpoint for fetching tech news
    const apiUrl = 'https://api.bk9.dev/details/tnews';
    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (!data.status || !data.BK9) {
            await socket.sendMessage(sender, {
                text: '*❌ Failed to fetch tech news!*\nThe service may be down. Try again later.'
            }, { quoted: fswtag });
            break;
        }

        const newsItem = data.BK9;
        // Clean up description (strip HTML/tags for brevity)
        let cleanDesc = newsItem.desc ? newsItem.desc.replace(/<[^>]*>/g, '').slice(0, 200) + '...' : 'No description available';
        // Format the response message
        let teksnya = `*ACD MD LITE TECH NEWS 🤍*\n\n` +
                      `📰 *Headline*: ${newsItem.title || 'N/A'}\n\n` +
                      `📖 *Summary*:\n${cleanDesc}\n\n` +
                      `🔗 *Read More*: ${newsItem.link || 'N/A'}\n\n` +
                      `> *- Latest Tech Update | ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

        let imageUrl = newsItem.img || 'https://via.placeholder.com/300?text=Tech+News'; // Fallback image

        // Send the formatted news message with image
        await socket.sendMessage(sender, {
            caption: teksnya,
            image: { url: imageUrl },
            contextInfo: {
                mentionedJid: [sender],
                forwardingScore: 999,
                isForwarded: false,
                forwardedNewsletterMessageInfo: {
                    newsletterName: `ACD MD MINI`,
                    serverMessageId: 143
                }
            }
        }, { quoted: fswtag });
    } catch (error) {
        console.error('Error fetching tech news:', error);
        await socket.sendMessage(sender, {
            text: '*❌ Error fetching tech news!*\nPlease try again later.'
        }, { quoted: fswtag });
    }
    break;
	}
					
				    case 'channelinfo': {
    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };
						const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}

    // Extract channel link from user input (assuming it comes after the command, e.g., ".channelinfo <link>")
    let channelLink = args.join(' ').trim(); // args is the command arguments array
    if (!channelLink.startsWith('https://whatsapp.com/channel/')) {
        await socket.sendMessage(sender, {
            text: '*Please provide a valid link*\n\n`Example :` .channelinfo https://whatsapp.com/channel/0029VbBGipAJkK75w00Msb2p'
        }, { quoted: fswtag });
        break;
    }

    // API endpoint for fetching channel details
    const apiUrl = 'https://delirius-apiofc.vercel.app/tools/whatsappchannelstalk';
    try {
        const response = await fetch(`${apiUrl}?channel=${encodeURIComponent(channelLink)}`);
        const data = await response.json();

        if (!data.status || !data.data) {
            await socket.sendMessage(sender, {
                text: '`❌ Failed to fetch channel details!`*\nThe link may be invalid or the service is down. Try again later.'
            }, { quoted: fswtag });
            break;
        }

        const channelData = data.data;
        // Format the response message 
        let teksnya = `*ACD MD LITE CHANNEL INFO 🤍"*\n\n` +
                      `╭━━━━━━━━━━━━━━━━━●◌\n` +
                      `│ \`■ Channel Name :\` ${channelData.title || 'N/A'}\n` +
                      `│ \`■ Followers :\` ${channelData.followers || 'N/A'}\n` +
                      `│ \`■ Verified :\` ${channelData.verified ? '✅ Yes' : '❌ No'}\n` +
                      `│ \`■ Description :\` ${channelData.description ? channelData.description.slice(0, 100) + '...' : 'N/A'}\n` +
                      `│ \`■ Link :\` ${channelLink}\n` +
                      `╰━━━━━━━━━━━━━━━━━●◌\n\n` +
                      `> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;
            
		
        // Use the channel's profile photo with a fallback
        let imageUrl = channelData.profile || 'https://via.placeholder.com/150'; // Fallback if no profile image

        // Send the formatted message with channel details
        await socket.sendMessage(sender, {
            caption: teksnya,
            image: { url: imageUrl },
            contextInfo: {
                mentionedJid: [sender],
                forwardingScore: 999,
                isForwarded: false,
                forwardedNewsletterMessageInfo: {
                    newsletterName: `ACD MD MINI`,
                    serverMessageId: 143
                }
            }
        }, { quoted: fswtag });
    } catch (error) {
        console.error('Error fetching channel details:', error);
        await socket.sendMessage(sender, {
            text: '`❌ Error fetching channel details!`*\nPlease check the link or try again later.'
        }, { quoted: fswtag });
    }
    break;
			}
			
case 'htag': {
    try {
        const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };

        const senderNumber = sender.split('@')[0];
        const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);
        const isGroup = from.endsWith('@g.us');

  
        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'
            }, { quoted: fswtag });
        }

        if (!isGroup) {
            return await socket.sendMessage(sender, {
                text: '`◯ This command can only be used in a group.`'
            }, { quoted: fswtag });
        }

        const metadata = await socket.groupMetadata(from);
        const participants = metadata.participants || [];

        if (participants.length === 0) {
            return await socket.sendMessage(sender, {
                text: '⚠️ No participants found in this group.'
            }, { quoted: fswtag });
        }

        const args = text.trim().split(/\s+/).slice(1);
        const q = args.join(' ');
        if (!q) {
            return await socket.sendMessage(sender, {
                text: '💬 Please provide a message to tag everyone.\n\nExample:\n.hidetag Hello all!'
            }, { quoted: fswtag });
        }

        
        const participantIds = participants.map(p => p.id);

        await socket.sendMessage(from, {
            text: q,
            mentions: participantIds
        }, { quoted: fswtag });

    } catch (e) {
        console.error("Error while sending hidetag message:", e);
        await socket.sendMessage(sender, {
            text: "❗ An error occurred while trying to send the hidetag message."
        }, { quoted: fswtag });
    }
    break;
}


					    case 'xvideo': {

							const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    const isOwner = senderNumber === config.OWNER_NUMBER;
    const isBotUser = activeSockets.has(senderNumber);

    if (!isOwner && !isBotUser) {
        return await socket.sendMessage(sender, {
            text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'
        }, { quoted: fswtag });
	}
    try {
        let myquoted = msg.quoted || null; // Define myquoted using the quoted message or null if unavailable
        if (!args[0]) {
            return await socket.sendMessage(sender, {
                text: '*❌ Please provide a search query or URL*\n`Example :` .xvideo mia'
            }, { quoted: fswtag });
        }

        let video = null, isURL = false;
        if (!args[0].startsWith('http')) {
            await socket.sendMessage(sender, { react: { text: '🔍', key: msg.key } });

            const searchResponse = await axios.get(`https://saviya-kolla-api.koyeb.app/search/xvideos?query=${args.join(' ')}`);

            if (!searchResponse.data.status || !searchResponse.data.result || searchResponse.data.result.length === 0) {
                throw new Error('No results found');
            }

            video = searchResponse.data.result[0];

        } else { 
            video = args[0];
            isURL = true;
        }

        const dlResponse = await axios.get(`https://saviya-kolla-api.koyeb.app/download/xvideos?url=${encodeURIComponent(isURL ? video : video.url)}`);
        if (!dlResponse.data.status) throw new Error('Download API failed');

        const dl = dlResponse.data.result;

        await socket.sendMessage(sender, {
            video: { url: dl.url },
            caption: `*⛔ ${dl.title}*\n\n╭━━━━━━━━━━━━━━━━━●◌\n│ ● ${isURL ?  "" : `Duration: ${video.duration}`}\n│ ● Views: ${dl.views}\n│ ● Likes: ${dl.likes}\n│ ● Dislikes: ${dl.dislikes}\n╰━━━━━━━━━━━━━━━━━●◌\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`,
            mimetype: 'video/mp4'
        }, { quoted: fswtag });

    } catch (error) {
        console.error('❌ XVideo error:', error);
        await socket.sendMessage(sender, {
            text: '*❌ Failed to fetch video*'
        }, { quoted: fswtag });
    }
    break;
						}
				
       case 'ai': {
    const fetch = require('node-fetch');

    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    try {
        const senderNumber = sender.split("@")[0];
        const args = text.trim().split(/\s+/).slice(1);
        const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'
            }, { quoted: fswtag });
        }

        if (!args[0]) {
            return await socket.sendMessage(sender, {
                text: '💬 කරුණාකර *text* එකක් දෙන්න!\n\nExample:\n.ai Who are you?'
            }, { quoted: fswtag });
        }

        const prompt = args.join(" ");
        const api = `https://api.bk9.dev/ai/gemini?q=${encodeURIComponent(prompt)}`;

        const response = await fetch(api);
        const result = await response.json();

        const data = result?.data;

        if (!data || !data.BK9) {
            return await socket.sendMessage(sender, {
                text: '⚠️ AI error!'
            }, { quoted: fswtag });
        }

        await socket.sendMessage(sender, {
            text: `${data.BK9}`
        }, { quoted: fswtag });

    } catch (err) {
        console.error(err);
        await socket.sendMessage(sender, {
            text: '⚠️ AI API error!'
        }, { quoted: fswtag });
    }
    
    break;
					}

					case 'gdrive': {
    const axios = require('axios');
      
    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    const isOwner = senderNumber === config.OWNER_NUMBER;
    const isBotUser = activeSockets.has(senderNumber);

    if (!isOwner && !isBotUser) {
        return await socket.sendMessage(sender, {
            text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'
        }, { quoted: fswtag });
    }

    if (!args.length) {
        return await socket.sendMessage(sender, { text: 'Please provide a `Googledrive URL` to download.' }, { quoted: fswtag });
    }
     
    const gdrivelink = args.join(" ");
     
    try {
        await socket.sendMessage(sender, { react: { text: "⏳", key: msg.key } });

        const apiUrl = `https://api.bk9.dev/download/gdrive?url=${encodeURIComponent(gdrivelink)}`;

        const { data } = await axios.get(apiUrl);
                 
        if (!data || !data.BK9) {
            return await socket.sendMessage(sender, { text: '`No valid download link` found for that Googledrive URL.' }, { quoted: fswtag });
        }

        const gammta = data.BK9; // ✅ FIXED — using API response correctly

        const downloadurl = gammta.downloadUrl;     
        const fileSize = gammta.fileSize;     
        const mimetype = gammta.mimetype;  
        const fileName = gammta.fileName;

        const caption = `
╭━━━━━━━━━━━━━━━━━●◌
│ \`■ File Name :\` ${fileName}
│ \`■ Size :\` ${fileSize}
╰━━━━━━━━━━━━━━━━━●◌

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

        await socket.sendMessage(sender, { react: { text: "⬇️", key: msg.key } });

        await socket.sendMessage(sender, {
            document: { url: downloadurl },
            fileName: fileName,
            mimetype: mimetype,
            caption: caption
        }, { quoted: fswtag });

        await socket.sendMessage(sender, { react: { text: "✅", key: msg.key } });

    } catch (err) {
        console.error(err);
        await socket.sendMessage(sender, { text: 'Error occurred while fetching the Googledrive file.' }, { quoted: fswtag });
    }
    break;
					}
					
    					case 'mediafire': {
    const axios = require('axios');
    const mfLink = require('mediafire-getlink');
    
    const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

    const isOwner = senderNumber === config.OWNER_NUMBER;
    const isBotUser = activeSockets.has(senderNumber);

    if (!isOwner && !isBotUser) {
        return await socket.sendMessage(sender, {
            text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'
        }, { quoted: fswtag });
    }

    if (!args.length) {
        return await socket.sendMessage(sender, { text: 'Please provide a `Mediafire URL` to download.' }, { quoted: fswtag });
    }

    const mediafireUrl = args.join(" ");
    try {
        await socket.sendMessage(sender, { react: { text: "⏳", key: msg.key } });

        const directUrl = await mfLink(mediafireUrl);
        if (!directUrl) {
            return await socket.sendMessage(sender, { text: '`No valid download link` found for that Mediafire URL.' }, { quoted: fswtag });
        }

        const headRes = await axios.head(directUrl);
        const sizeInBytes = parseInt(headRes.headers['content-length']) || 0;
        const fileSize = (sizeInBytes / 1048576).toFixed(2);
        const mimetype = headRes.headers['content-type'] || "application/octet-stream";

        const parts = mediafireUrl.split('/');
        const fileName = parts[parts.length - 2] || 'downloaded_file';

        const caption = `
╭━━━━━━━━━━━━━━━━━●◌
│ \`■ File Name :\` ${fileName}
│ \`■ Size :\` ${fileSize} MB
╰━━━━━━━━━━━━━━━━━●◌

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

        await socket.sendMessage(sender, { react: { text: "⬇️", key: msg.key } });

        await socket.sendMessage(sender, {
            document: { url: directUrl },
            fileName: fileName,
            mimetype: mimetype
        }, { quoted: fswtag });

        await socket.sendMessage(sender, { react: { text: "✅", key: msg.key } });

    } catch (err) {
        console.error(err);
        await socket.sendMessage(sender, { text: 'Error occurred while fetching the Mediafire file.' }, { quoted: fswtag });
    }
    break;
			   }
					
					case 'tiktok': {
        const axios = require('axios');
       
const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };
    
    const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
		
        const q = msg.message?.conversation ||
                  msg.message?.extendedTextMessage?.text ||
                  msg.message?.imageMessage?.caption ||
                  msg.message?.videoMessage?.caption || '';

        const link = q.replace(/^[.\/!]tiktok(dl)?|tt(dl)?\s*/i, '').trim();

        if (!link) {
            return await socket.sendMessage(sender, {
                text: '📃 *Usage:* `.tiktok <link>`'
            }, { quoted: fswtag });
        }

        if (!link.includes('tiktok.com')) {
            return await socket.sendMessage(sender, {
                text: '❌ *Invalid TikTok link.*'
            }, { quoted: fswtag });
        }

        try {
            await socket.sendMessage(sender, {
                text: '⏳ Downloading video, please wait...'
            }, { quoted: fswtag });

            const apiUrl = `https://delirius-apiofc.vercel.app/download/tiktok?url=${encodeURIComponent(link)}`;
            const { data } = await axios.get(apiUrl);

            if (!data?.status || !data?.data) {
                return await socket.sendMessage(sender, {
                    text: '❌ Failed to fetch TikTok video.'
                }, { quoted: fswtag });
            }

            const { title, like, comment, share, author, meta } = data.data;
            const video = meta.media.find(v => v.type === "video");

            if (!video || !video.org) {
                return await socket.sendMessage(sender, {
                    text: '❌ No downloadable video found.'
                }, { quoted: fswtag });
            }

            const caption = `${title}\n\n` +
 `> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

            await socket.sendMessage(sender, {
                video: { url: video.org },
                caption: caption,
                contextInfo: { mentionedJid: [msg.key.participant || sender] }
            }, { quoted: fswtag });
        } catch (err) {
            console.error("TikTok command error:", err);
            await socket.sendMessage(sender, {
                text: `❌ An error occurred:\n${err.message}`
            }, { quoted: fswtag });
        }
        break;
						}

		        case 'fb': {
    const axios = require('axios');

					const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };
					
const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}

    const q = msg.message?.conversation ||
              msg.message?.extendedTextMessage?.text ||
              msg.message?.imageMessage?.caption ||
              msg.message?.videoMessage?.caption || '';

    const link = q.replace(/^[.\/!]facebook(dl)?\s*/i, '').trim();

    if (!link) {
        return await socket.sendMessage(sender, {
            text: '📃 *Usage :* .fb `<facebook link>`'
        }, { quoted: fswtag });
    }

    if (!link.includes('facebook.com')) {
        return await socket.sendMessage(sender, {
            text: '📃 *Usage :* .fb `<link>`'
        }, { quoted: fswtag });
    }

    try {
        await socket.sendMessage(sender, {
            text: '⏳ Downloading video, `please wait...`'
        }, { quoted: fswtag });

        const apiUrl = `https://api.bk9.dev/download/fb?url=${encodeURIComponent(link)}`;
        const { data } = await axios.get(apiUrl);

        if (!data || !data.BK9) {
            return await socket.sendMessage(sender, {
                text: '*Failed to fetch Fb video.*'
            }, { quoted: fswtag });
        }

        const result = data.BK9;
        const videoUrl = result.hd || result.sd;
        const quality = result.hd ? "HD ✅" : "SD ⚡";

        if (!videoUrl) {
            return await socket.sendMessage(sender, {
                text: '*No downloadable video found.*'
            }, { quoted: fswtag });
        }

        const caption = `\`▢ Quality :\` ${quality}\n\n` +
                        `> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

        await socket.sendMessage(sender, {
            video: { url: videoUrl },
            caption: caption,
            thumbnail: result.thumb ? await axios.get(result.thumb, { responseType: "arraybuffer" }).then(res => Buffer.from(res.data)) : null,
            contextInfo: { mentionedJid: [msg.key.participant || sender] }
        }, { quoted: fswtag });

    } catch (err) {
        console.error("Fb command error:", err);
        await socket.sendMessage(sender, {
            text: `⚠️ Error occurred:\n${err.message}`
        }, { quoted: fswtag });
    }
    break;
				}

                case 'insta':
case 'instagram':
case 'instadl': {

const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };
        
const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
		
    try {
        const text = (msg.message?.conversation || msg.message?.extendedTextMessage?.text || '').trim();
        const q = text.split(" ").slice(1).join(" ").trim();

        if (!q) {
            await socket.sendMessage(sender, { 
                text: '*Usage:* .insta `<instagram link>`'
            }, { quoted: fswtag });
            return;
        }

        if (!q.includes('instagram.com')) {
            await socket.sendMessage(sender, { 
                text: '*Invalid `Instagram link.`*'
            }, { quoted: fswtag });
            return;
        }

        await socket.sendMessage(sender, { text: '⏳ Downloading Instagram post, `please wait...`' }, { quoted: fswtag });

        const apiUrl = `https://delirius-apiofc.vercel.app/download/instagram?url=${encodeURIComponent(q)}`;
        const { data } = await axios.get(apiUrl);

        if (!data?.status || !data?.data) {
            await socket.sendMessage(sender, { 
                text: 'Failed to fetch Instagram media.'
            }, { quoted: fswtag });
            return;
        }

        for (const item of data.data) {

            await socket.sendMessage(sender, {
                [item.type]: { url: item.url },
                caption: `📷 *Instagram ${item.type.toUpperCase()}*\n${q}\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`,
                headerType: 4
            }, { quoted: fswtag });
        }

    } catch (err) {
        console.error("Instagram command error:", err);
        await socket.sendMessage(sender, { 
            text: `An error occurred:\n${err.message}`
        }, { quoted: fswtag });
    }
    break;
				}

		    case 'img': {
		    
		   const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };
        
		    const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
		
        const prefix = config.PREFIX;
        const q = body.replace(/^[.\/!]img\s*/i, '').trim();

        if (!q) return await socket.sendMessage(sender, {
            text: '🔍 Please provide a search query. Ex: `.img sunset`'
        }, { quoted: fswtag });

        try {
            const res = await axios.get(`https://allstars-apis.vercel.app/pinterest?search=${encodeURIComponent(q)}`);
            const data = res.data.data;

            if (!data || data.length === 0) {
                return await socket.sendMessage(sender, {
                    text: '❌ No images found for your query.'
                }, { quoted: fswtag });
            }

            const randomImage = data[Math.floor(Math.random() * data.length)];

            const buttonMessage = {
                image: { url: randomImage },
                caption: `🖼️ *Image Search:* ${q}\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`,
                headerType: 4
            };

            await socket.sendMessage(from, buttonMessage, { quoted: fswtag });
        } catch (err) {
            console.error("❌ image axios error:", err.message);
            await socket.sendMessage(sender, {
                text: '❌ Failed to fetch images.'
            }, { quoted: fswtag });
        }
        break;
				}

case 'apk': {
    const axios = require('axios');
    
    const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };

const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
		
    if (!args.length) {
        return await socket.sendMessage(sender, { text: 'Please provide an `app name` to search.' }, { quoted: fswtag });
    }

    const query = args.join(" ");
    try {
        await socket.sendMessage(sender, { react: { text: "⏳", key: msg.key } });

        const apiUrl = `http://ws75.aptoide.com/api/7/apps/search/query=${encodeURIComponent(query)}/limit=1`;
        const res = await axios.get(apiUrl);
        const data = res.data;

        if (!data?.datalist?.list?.length) {
            return await socket.sendMessage(sender, { text: '`No results` found for that app name.' }, { quoted: fswtag });
        }

        const app = data.datalist.list[0];
        const appSize = (app.size / 1048576).toFixed(2);

        const caption = `
╭━━━━━━━━━━━━━━━━━●◌
│ \`■ Name :\` ${app.name}
│ \`■ Size :\` ${appSize} MB
│ \`■ Update Date :\` ${app.updated}
╰━━━━━━━━━━━━━━━━━●◌

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

        await socket.sendMessage(sender, { react: { text: "⬇️", key: msg.key } });

        await socket.sendMessage(sender, {
            image: { url: app.icon },
            caption
        }, { quoted: fswtag });

        await socket.sendMessage(sender, {
            document: { url: app.file.path_alt },
            fileName: `${app.name}.apk`,
            mimetype: "application/vnd.android.package-archive"
        }, { quoted: fswtag });

        await socket.sendMessage(sender, { react: { text: "✅", key: msg.key } });

    } catch (err) {
        console.error(err);
        await socket.sendMessage(sender, { text: 'Error occurred while fetching the APK.' }, { quoted: fswtag });
    }
    break;		
																		}
			////// 02. Other Cases //////

					case 'npm': {
    const axios = require('axios');

const fswtag = {
        key: {
            remoteJid: "status@broadcast",
            fromMe: false,
            id: 'FAKE_META_ID_001',
            participant: '13135550002@s.whatsapp.net'
        },
        message: {
            contactMessage: {
                displayName: 'ACD MD LITE',
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
            }
        }
    };

	    const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}

    // Extract query from message
    const q = msg.message?.conversation ||
              msg.message?.extendedTextMessage?.text ||
              msg.message?.imageMessage?.caption ||
              msg.message?.videoMessage?.caption || '';

    // Clean the command prefix (.npm, /npm, !npm, etc.)
    const packageName = q.replace(/^[.\/!]npm\s*/i, '').trim();

    // Check if package name is provided
    if (!packageName) {
        return await socket.sendMessage(sender, {
            text: '📦 `Usage :` .npm <package-name>\n\nExample: .npm express'
        }, { quoted: fswtag });
    }

    try {
        // Send searching message
        await socket.sendMessage(sender, {
            text: `🔎 Searching npm for: *${packageName}*`
        }, { quoted: fswtag });

        // Construct API URL
        const apiUrl = `https://registry.npmjs.org/${encodeURIComponent(packageName)}`;
        const { data, status } = await axios.get(apiUrl);

        // Check if API response is valid
        if (status !== 200) {
            return await socket.sendMessage(sender, {
                text: '🚫 Package not found. Please check the package name and try again.'
            }, { quoted: fswtag });
        }

        // Extract package details
        const latestVersion = data["dist-tags"]?.latest || 'N/A';
        const description = data.description || 'No description available.';
        const npmUrl = `https://www.npmjs.com/package/${packageName}`;
        const license = data.license || 'Unknown';
        const repository = data.repository ? data.repository.url.replace('git+', '').replace('.git', '') : 'Not available';

        // Format the caption
        const caption = `📦 *NPM Package Search*

╭━━━━━━━━━━━━━━━━━●◌
│ ● *Package:* ${packageName}
│ ● *Description:* ${description}
│ ● *Latest Version:* ${latestVersion}
│ ● *License:* ${license}
│ ● *Repository:* ${repository}
│ ● *NPM URL:* ${npmUrl}
╰━━━━━━━━━━━━━━━━━●◌

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

        // Send message with package details
        await socket.sendMessage(sender, {
            text: caption,
        }, { quoted: fswtag });

    } catch (err) {
        console.error("NPM command error:", err);
        await socket.sendMessage(sender, {
            text: '❌ An error occurred while fetching package details. Please try again later.'
        }, { quoted: fswtag });
    }

    break;
				}
					
			case 'pair':
		    case 'freebot':{
        const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));
        const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        
        const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };

        const q = msg.message?.conversation ||
                  msg.message?.extendedTextMessage?.text ||
                  msg.message?.imageMessage?.caption ||
                  msg.message?.videoMessage?.caption || '';

        const number = q.replace(/^[.\/!]pair\s*/i, '').trim();

        if (!number) {
            return await socket.sendMessage(sender, {
                text: '*📃 Usage:* .freebot `<Your Number>`'
            }, { quoted: fswtag });
											}

        try {
            const url = `https://acdmdlite-app-02-f29723b42873.herokuapp.com/code?number=${encodeURIComponent(number)}`;
            const response = await fetch(url);
            const bodyText = await response.text();

            console.log("🌐 API Response:", bodyText);

            let result;
            try {
                result = JSON.parse(bodyText);
            } catch (e) {
                console.error("❌ JSON Parse Error:", e);
                return await socket.sendMessage(sender, {
                    text: '❌ Invalid response from server. Please contact support.'
                }, { quoted: fswtag });
            }

            if (!result || !result.code) {
                return await socket.sendMessage(sender, {
                    text: '❌ Failed to retrieve pairing code. Please check the number.'
                }, { quoted: fswtag });
            }

            await socket.sendMessage(sender, {
                text: `╭━━━━━━━━━━━━━━━━━●◌\n│   \`ACD MD LITE PAIR\` ✅\n╰━━━━━━━━━━━━━━━━━●◌\n\n*🌐 Use Below Code To Connect Our Bot*`
            }, { quoted: fswtag });

            await sleep(2000);

            await socket.sendMessage(sender, {
                text: `${result.code}`
            }, { quoted: fswtag });
        } catch (err) {
            console.error("❌ Pair Command Error:", err);
            await socket.sendMessage(sender, {
                text: '❌ An error occurred while processing your request. Please try again later.'
            }, { quoted: fswtag });
        }
        break;
    }

		
			case 'fonts': {
  const axios = require("axios");
  
  const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };

const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
		
  const q =
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.imageMessage?.caption ||
    msg.message?.videoMessage?.caption || '';

  const text = q.trim().replace(/^.fancy\s+/i, ""); // remove .fancy prefix

  if (!text) {
    return await socket.sendMessage(sender, {
      text: "*Please provide text to convert into fancy fonts.*\n\n*Example:* `.fonts Yeshan`"
    }, { quoted: fswtag });
  }

  try {
    const apiUrl = `https://www.dark-yasiya-api.site/other/font?text=${encodeURIComponent(text)}`;
    const response = await axios.get(apiUrl);

    if (!response.data.status || !response.data.result) {
      return await socket.sendMessage(sender, {
        text: "*Error fetching fonts from API. Please try again later.*"
      }, { quoted: fswtag });
    }

    // Format fonts list
    const fontList = response.data.result
      .map(font => `*${font.name}:*\n${font.result}`)
      .join("\n\n");

    const finalMessage = `💕 *ACD MD LITE Fancy Fonts*\n\n${fontList}\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;

    await socket.sendMessage(sender, {
      text: finalMessage
    }, { quoted: fswtag });

  } catch (err) {
    console.error("Fancy Font Error:", err);
    await socket.sendMessage(sender, {
      text: "*An error occurred while converting to fancy fonts.*"
    }, { quoted: fswtag });
  }

  break;
       }

    case 'bomb': {
    
    const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };
        
        const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}

        const q = msg.message?.conversation ||
                  msg.message?.extendedTextMessage?.text || '';
        const [target, text, countRaw] = q.split(',').map(x => x?.trim());

        const count = parseInt(countRaw) || 5;

        if (!target || !text || !count) {
            return await socket.sendMessage(sender, {
                text: '📃 *Usage:* .bomb <number>,<message>,<count>\n\nExample:\n.bomb `9476XXXXXXX,ACD MD MINI,5`'
            }, { quoted: fswtag });
        }

        const jid = `${target.replace(/[^0-9]/g, '')}@s.whatsapp.net`;

        if (count > 20) {
            return await socket.sendMessage(sender, {
                text: '❌ *Limit is 20 messages per bomb.*'
            }, { quoted: fswtag });
        }

        for (let i = 0; i < count; i++) {
            await socket.sendMessage(jid, { text });
            await delay(700);
        }

        await socket.sendMessage(sender, {
            text: `✅ Bomb sent to ${target} — ${count}x`
        }, { quoted: fswtag });
        break;
    }

					
			case 'getpp': {
			
			const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };
		
		const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
          const targetJid1 = msg.message.extendedTextMessage?.contextInfo?.participant || sender;
          if (!targetJid1) return reply('Please reply to a message to fetch the profile picture.');
          const userPicUrl = await socket.profilePictureUrl(targetJid1, 'image').catch(() => null);
          if (!userPicUrl) return reply('No profile picture found for the specified user.');
          await socket.sendMessage(msg.key.remoteJid, {
            image: { url: userPicUrl },
            caption: '🖼️ Profile Picture Downloaded ✅.\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*',
                      }, { quoted: fswtag });
          break;
          }

		case 'jid': {
		
		const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };
        
		const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
        // Get user number from JID
        const userNumber = sender.split('@')[0]; // Extract number only
        
        await socket.sendMessage(sender, { 
            react: { 
                text: "🆔", // Reaction emoji
                key: msg.key 
            } 
        });
    
        await socket.sendMessage(sender, {
            text: `${sender}
            `.trim()
        }, { quoted: fswtag });
        break;
			}
			
			
        case 'send':
		case 'save':{
		
		const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };
        
		const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
		
    if (!msg.message.extendedTextMessage?.contextInfo?.quotedMessage) {
        return await socket.sendMessage(sender, {
            text: '*`Please reply to a WhatsApp Status message`*'
        }, { quoted: fswtag });
    }

    try {
        const quoted = msg.message.extendedTextMessage.contextInfo.quotedMessage;
        const type = Object.keys(quoted)[0];

        const stream = await downloadContentFromMessage(quoted[type], type.replace('Message', ''));
        const chunks = [];
        for await (let chunk of stream) chunks.push(chunk);
        const buffer = Buffer.concat(chunks);

        let sendOptions = {};
        if (type === 'imageMessage') {
            sendOptions = {
                image: buffer,
                caption: '\`ACD MD LITE Status Save Done ✅\`\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*',
			  };
        } else if (type === 'videoMessage') {
            sendOptions = {
                video: buffer,
                caption: '\`ACD MD LITE Status Save Done ✅\`\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*',
            };
			
        } else {
            return await socket.sendMessage(sender, {
                text: '*Only image/video statuses can be saved.*'
            }, { quoted: fswtag });
        }

        await socket.sendMessage(sender, sendOptions, { quoted: msg });
    } catch (error) {
        console.error('Save command error:', error);
        await socket.sendMessage(sender, {
            text: 'Failed to save the status.*'
        }, { quoted: fswtag });
    }

    break;
			}
			
			case 'vv': {
			
			const fswtag = {
            key: {
                remoteJid: "status@broadcast",
                fromMe: false,
                id: 'FAKE_META_ID_001',
                participant: '13135550002@s.whatsapp.net'
            },
            message: {
                contactMessage: {
                    displayName: 'ACD MD LITE',
                    vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                }
            }
        };

const isOwner = senderNumber === config.OWNER_NUMBER;
        const isBotUser = activeSockets.has(senderNumber);

        if (!isOwner && !isBotUser) {
            return await socket.sendMessage(sender, {
                text: '`◯ Bot Is Not Working For Your Number...`\n\n> *ᴜꜱᴇ ᴛʜɪꜱ ᴄᴏᴍᴍᴀɴᴅ ᴛᴏ ᴄᴏɴɴᴇᴄᴛ ᴏᴜʀ ʙᴏᴛ*\n`.ꜰʀᴇᴇʙᴏᴛ < ʏᴏᴜʀ ɴᴜᴍʙᴇʀ >`'

            }, { quoted: fswtag });
		}
		
    console.log('vv command triggered for:', number);
    if (!msg.message.extendedTextMessage?.contextInfo?.quotedMessage) {
        await socket.sendMessage(sender, {
            image: { url: config.RCD_IMAGE_PATH },
            caption: formatMessage(
                'ERROR',
                '*Please reply to a ViewOnce message.*',
                `- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -`
            )
        });
        break;
    }
    try {
        const quotedMessage = msg.message.extendedTextMessage.contextInfo.quotedMessage;
        const mtype = Object.keys(quotedMessage)[0];
        if (
            (mtype === 'imageMessage' && quotedMessage.imageMessage?.viewOnce) ||
            (mtype === 'videoMessage' && quotedMessage.videoMessage?.viewOnce) ||
            (mtype === 'audioMessage' && quotedMessage.audioMessage?.viewOnce)
        ) {
            const decryptingMessage = {
                image: { url: config.RCD_IMAGE_PATH },
                caption: formatMessage(
                    '🔓 DECRYPTING',
                    'Decrypting the ViewOnce Message...',
                    `- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -`
                )
            };
            const sentMessage = await socket.sendMessage(sender, decryptingMessage, { quoted: msg });
            const stream = await downloadContentFromMessage(quotedMessage[mtype], mtype.replace('Message', '')); 
            const chunks = [];
            for await (const chunk of stream) {
                chunks.push(chunk);
            }
            const buffer = Buffer.concat(chunks);

            let messageContent = {};
            let caption = '';
            switch (mtype) {
                case 'imageMessage':
                    caption = quotedMessage.imageMessage?.caption || `*ACD MD V2 IMAGE DECRYPTED ✅*\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;
                    messageContent = {
                        image: buffer,
                        caption: caption,
                        mimetype: quotedMessage.imageMessage?.mimetype || 'image/jpeg'
                    };
                    break;
                case 'videoMessage':
                    caption = quotedMessage.videoMessage?.caption || `*ACD MD V2 IMAGE DECRYPTED ✅*\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;
                    messageContent = {
                        video: buffer,
                        caption: caption,
                        mimetype: quotedMessage.videoMessage?.mimetype || 'video/mp4'
                    };
                    break;
                case 'audioMessage':
                    caption = quotedMessage.audioMessage?.caption || `*ACD MD V2 IMAGE DECRYPTED ✅*\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`;
                    messageContent = {
                        audio: buffer,
                        caption: caption,
                        mimetype: quotedMessage.audioMessage?.mimetype || 'audio/mp4',
                        ptt: quotedMessage.audioMessage?.ptt || false
                    };
                    break;
                default:
                    await socket.sendMessage(sender, {
                        image: { url: config.RCD_IMAGE_PATH },
                        caption: formatMessage(
                            'ERROR',
                            'Only ViewOnce image, video, and audio messages are supported',
                            `- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -`
                        )
                    });
                    await socket.sendMessage(sender, { delete: sentMessage.key });
                    return;
            }
            await socket.sendMessage(sender, messageContent, { quoted: msg });
            await socket.sendMessage(sender, { delete: sentMessage.key });
            await socket.sendMessage(sender, {
                image: { url: config.RCD_IMAGE_PATH },
                caption: formatMessage(
                    '✅ SUCCESS',
                    'ViewOnce message decrypted and sent successfully!',
                    `- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -`
                )
                    });
        } else {
            await socket.sendMessage(sender, {
                image: { url: config.RCD_IMAGE_PATH },
                caption: formatMessage(
                    'ERROR',
                    '*Please reply to a ViewOnce message!*',
                    `- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -`
                )
            });
        }
    } catch (error) {
        console.error('VV Command Error:', error);
        await socket.sendMessage(sender, {
            image: { url: config.RCD_IMAGE_PATH },
            caption: formatMessage(
                'ERROR',
                `Error decrypting ViewOnce message: ${error.message}`,
                `- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -`
            )
        });
    }
    break;
			}
                case "settings": {
                    const fswtag = {
                        key: {
                            remoteJid: "status@broadcast",
                            fromMe: false,
                            id: 'FAKE_META_ID_001',
                            participant: '13135550002@s.whatsapp.net'
                        },
                        message: {
                            contactMessage: {
                                displayName: 'ACD MD MINI',
                                vcard: `BEGIN:VCARD
VERSION:3.0
N:Alip;;;;
FN:Alip
TEL;waid=13135550002:+1 313 555 0002
END:VCARD`
                            }
                        }
                    };
                    try {
                        const isOwner = senderNumber === config.OWNER_NUMBER;
                        const isBotUser = activeSockets.has(senderNumber);

                        if (!isOwner && !isBotUser) {
                            return await reply("*You are not authorized to use this command 💬*");
                        }

                        const userConfig = socket.config;
                        const prefix = userConfig.PREFIX;

                        const settingOptions = {
                            name: 'single_select',
                            paramsJson: JSON.stringify({
                                title: 'CONFIG SETTINGS',
                                sections: [
                                    {
                                        title: 'SELECT WORK TYPE',
                                        rows: [
                                            { title: 'PUBLIC', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}wtype public` },
                                            { title: 'ONLY GROUPS', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}wtype groups` },
                                            { title: 'ONLY INBOX', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}wtype inbox` },
                                            { title: 'PRIVATE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}wtype private` },
                                        ],
                                    },
                                    {
                                        title: 'SELECT FAKE RECORDING / TYPING',
                                        rows: [
                                            { title: 'FAKE TYPING', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}wapres composing` },
                                            { title: 'FAKE RECORDING', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}wapres recording` },
                                        ],
                                    },
                                    {
                                        title: 'SELECT ALWAYS ONLINE',
                                        rows: [
                                            { title: 'TRUE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}wapres available` },
                                            { title: 'FALSE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}wapres unavailable` },
                                        ],
                                    },
                                    {
                                        title: 'SELECT AUTO STATUS SEEN',
                                        rows: [
                                            { title: 'TRUE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}rstatus on` },
                                            { title: 'FALSE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}rstatus off` },
                                        ],
                                    },
                                    {
                                        title: 'SELECT AUTO STATUS REACT',
                                        rows: [
                                            { title: 'TRUE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}arm on` },
                                            { title: 'FALSE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}arm off` },
                                        ],
                                    },
                                    {
                                        title: 'SELECT CALL REJECT',
                                        rows: [
                                            { title: 'TRUE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}creject on` },
                                            { title: 'FALSE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}creject off` },
                                        ],
                                    },
                                    {
                                        title: 'SELECT AUTO REPLY STATUS',
                                        rows: [
                                            { title: 'TRUE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}sreply on` },
                                            { title: 'FALSE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}sreply off` },
                                        ],
                                    },
                                    {
                                        title: 'SELECT AUTO READ MASSAGES',
                                        rows: [
                                            { title: 'READ ALL MASSAGES', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}mread all` },
                                            { title: 'READ ONLY COMMANDS', description: '- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}mread cmd` },
                                            { title: 'FALSE', description: '© - ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -', id: `${prefix}mread off` },
                                        ],
                                    },
                                ],
                            }),
                        };

                        await socket.sendMessage(m.chat, {
                            headerType: 1,
                            viewOnce: true,
                            image: { url: config.RCD_IMAGE_PATH },
                            caption: `⚙️ \`ACD MD LITE CONFIG SETTINGS\` ⚙️

╭──────────────────●◯
│ \`■ Work Type :\` ${userConfig.WORK_TYPE}
│ \`■ Bot Presence :\` ${userConfig.PRESENCE}
│ \`■ Auto Status Seen :\` ${userConfig.AUTO_VIEW_STATUS}
│ \`■ Auto Status React :\` ${userConfig.AUTO_LIKE_STATUS}
│ \`■ Auto Call Reject :\` ${userConfig.ANTI_CALL}
│ \`■ Read Massages :\` ${userConfig.AUTO_READ_MESSAGE}
│ \`■ Status Auto Reply :\` ${userConfig.AUTO_REPLY_STATUS}
╰──────────────────●◯

> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*`,
                            buttons: [
                                {
                                    buttonId: 'settings_action',
                                    buttonText: { displayText: '⚙️ Configure Settings' },
                                    type: 4,
                                    nativeFlowInfo: settingOptions,
                                },
                            ],
                            footer: config.CAPTION,
                        }, { quoted: fswtag });
                    } catch (e) {
                        reply("*❌ Error !!*");
                        console.log(e);
                    }
                    break;
                }
                case "wtype": {
                    await socket.sendMessage(sender, { react: { text: '🛠️', key: msg.key } });
                    try {
                        if (!isOwner)
                            return await reply("*You are not authorized to use this command 💬*");
                        let q = args[0];
                        const settings = {
                            groups: "groups",
                            inbox: "inbox",
                            private: "private",
                            public: "public"
                        };
                        if (settings[q]) {
                            await handleSettingUpdate(socket, "WORK_TYPE", settings[q], reply, number);
                        }
                    } catch (e) {
                        console.log(e);
                        reply(`${e}`);
                    }
                    break;
                }
                case "wapres": {
                    await socket.sendMessage(sender, { react: { text: '🛠️', key: msg.key } });
                    try {
                        if (!isOwner)
                            return await reply("*You are not authorized to use this command 💬*");
                        let q = args[0];
                        const settings = {
                            composing: "composing",
                            recording: "recording",
                            available: "available",
                            unavailable: "unavailable"
                        };
                        if (settings[q]) {
                            await handleSettingUpdate(socket, "PRESENCE", settings[q], reply, number);
                        }
                    } catch (e) {
                        console.log(e);
                        reply(`${e}`);
                    }
                    break;
                }
                case "rstatus": {
                    await socket.sendMessage(sender, { react: { text: '🛠️', key: msg.key } });
                    try {
                        if (!isOwner)
                            return await reply("*You are not authorized to use this command 💬*");
                        let q = args[0];
                        const settings = {
                            on: "true",
                            off: "false"
                        };
                        if (settings[q]) {
                            await handleSettingUpdate(socket, "AUTO_VIEW_STATUS", settings[q], reply, number);
                        }
                    } catch (e) {
                        console.log(e);
                        reply(`${e}`);
                    }
                    break;
                }
                case "sreply": {
                    await socket.sendMessage(sender, { react: { text: '🛠️', key: msg.key } });
                    try {
                        if (!isOwner)
                            return await reply("*You are not authorized to use this command 💬*");
                        let q = args[0];
                        const settings = {
                            on: "true",
                            off: "false"
                        };
                        if (settings[q]) {
                            await handleSettingUpdate(socket, "AUTO_REPLY_STATUS", settings[q], reply, number);
                        }
                    } catch (e) {
                        console.log(e);
                        reply(`${e}`);
                    }
                    break;
                }
                case "creject": {
                    await socket.sendMessage(sender, { react: { text: '🛠️', key: msg.key } });
                    try {
                        if (!isOwner)
                            return await reply("*You are not authorized to use this command 💬*");
                        let q = args[0];
                        const settings = {
                            on: "on",
                            off: "off",
                        };
                        if (settings[q]) {
                            await handleSettingUpdate(socket, "ANTI_CALL", settings[q], reply, number);
                        }
                    } catch (e) {
                        console.log(e);
                        reply(`${e}`);
                    }
                    break;
                }
                case "arm": {
                    await socket.sendMessage(sender, { react: { text: '🛠️', key: msg.key } });
                    try {
                        if (!isOwner)
                            return await reply("*You are not authorized to use this command 💬*");
                        let q = args[0];
                        const settings = {
                            on: "true",
                            off: "false",
                        };
                        if (settings[q]) {
                            await handleSettingUpdate(socket, "AUTO_LIKE_STATUS", settings[q], reply, number);
                        }
                    } catch (e) {
                        console.log(e);
                        reply(`${e}`);
                    }
                    break;
                }
                case "mread": {
                    await socket.sendMessage(sender, { react: { text: '🛠️', key: msg.key } });
                    try {
                        if (!isOwner)
                            return await reply("*You are not authorized to use this command 💬*");
                        let q = args[0];
                        const settings = {
                            all: "all",
                            cmd: "cmd",
                            off: "off"
                        };
                        if (settings[q]) {
                            await handleSettingUpdate(socket, "AUTO_READ_MESSAGE", settings[q], reply, number);
                        }
                    } catch (e) {
                        console.log(e);
                        reply(`${e}`);
                    }
                    break;
                } 

       
            }
                } catch (error) {
            console.error('Command handler error:', error);
            await socket.sendMessage(sender, {
                image: { url: config.RCD_IMAGE_PATH },
                caption: formatMessage(
                    '⚠️ ERROR',
                    'An error occurred while processing your command. Please try again.',
                    '- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -'
                )
            });
        }
    });
}
 async function setupMessageHandlers(socket) {
    socket.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.remoteJid === 'status@broadcast' || msg.key.remoteJid === config.NEWSLETTER_JID) return;

        if (socket.config.AUTO_RECORDING === 'true') {
            try {
                await socket.sendPresenceUpdate('recording', msg.key.remoteJid);
                console.log(`Set recording presence for ${msg.key.remoteJid}`);
            } catch (error) {
                console.error('Failed to set recording presence:', error);
            }
        }
    });
}

async function setupCallHandlers(socket, number) {
    socket.ev.on('call', async (calls) => {
        try {
            if (socket.config.ANTI_CALL === 'off') {
                console.log(`Anti-call is disabled for number: ${number}`);
                return;
            }

            for (const call of calls) {
                if (call.status !== 'offer') continue;

                const { id, from } = call;
                await socket.rejectCall(id, from);
                await socket.sendMessage(from, {
                    text: '🔕 Your Call Has Been Declined By `ACD MD LITE`\n\n> *- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -*'
                });
                console.log(`Rejected call from ${from} with ID ${id}`);
            }
        } catch (err) {
            console.error('Anti-call error:', err.message);
        }
    });
}

module.exports = { setupCallHandlers };

async function saveSession(number, creds) {
    try {
        const sanitizedNumber = number.replace(/[^0-9]/g, '');

        // Validate creds before saving
        if (!creds || !creds.me || !creds.me.id) {
            console.warn(`Invalid creds object for ${sanitizedNumber}, skipping save`);
            return;
        }

        await Session.findOneAndUpdate(
            { number: sanitizedNumber },
            { creds, updatedAt: new Date() },
            { upsert: true }
        );

        const sessionPath = path.join(SESSION_BASE_PATH, `session_${sanitizedNumber}`);
        await fs.ensureDir(sessionPath);
        await fs.writeJson(path.join(sessionPath, 'creds.json'), creds, { spaces: 2 });

        let numbers = [];
        if (await fs.pathExists(NUMBER_LIST_PATH)) {
            numbers = await fs.readJson(NUMBER_LIST_PATH);
        }
        if (!numbers.includes(sanitizedNumber)) {
            numbers.push(sanitizedNumber);
            await fs.writeJson(NUMBER_LIST_PATH, numbers, { spaces: 2 });
        }

        console.log(`Session securely saved for ${sanitizedNumber}`);
    } catch (error) {
        console.error(`Failed to save session for ${number}:`, error);
    }
}

async function restoreSession(number) {
    try {
        const sanitizedNumber = number.replace(/[^0-9]/g, '');
        const session = await Session.findOne({ number: sanitizedNumber });
        if (!session) {
            console.warn(`No session found for ${sanitizedNumber} in MongoDB`);
            return null;
        }
        if (!session.creds || !session.creds.me || !session.creds.me.id) {
            console.error(`Invalid session data for ${sanitizedNumber}`);
            await deleteSession(sanitizedNumber);
            return null;
        }
        const sessionPath = path.join(SESSION_BASE_PATH, `session_${sanitizedNumber}`);
        await fs.ensureDir(sessionPath);
        await fs.writeJson(path.join(sessionPath, 'creds.json'), session.creds, { spaces: 2 });
        console.log(`Restored session for ${sanitizedNumber} from MongoDB`);
        return session.creds;
    } catch (error) {
        console.error(`Failed to restore session for ${number}:`, error);
        return null;
    }
}

async function deleteSession(number) {
    try {
        const sanitizedNumber = number.replace(/[^0-9]/g, '');
        await Session.deleteOne({ number: sanitizedNumber });
        const sessionPath = path.join(SESSION_BASE_PATH, `session_${sanitizedNumber}`);
        if (await fs.pathExists(sessionPath)) {
            await fs.remove(sessionPath);
        }
        if (await fs.pathExists(NUMBER_LIST_PATH)) {
            let numbers = await fs.readJson(NUMBER_LIST_PATH);
            numbers = numbers.filter(n => n !== sanitizedNumber);
            await fs.writeJson(NUMBER_LIST_PATH, numbers, { spaces: 2 });
        }
        console.log(`Deleted session for ${sanitizedNumber} from MongoDB, local storage, and numbers.json`);
    } catch (error) {
        console.error(`Failed to delete session for ${number}:`, error);
    }
}

async function loadUserConfig(number) {
    try {
        const sanitizedNumber = number.replace(/[^0-9]/g, '');
        const configDoc = await Session.findOne({ number: sanitizedNumber }, 'config');
        return { ...config, ...(configDoc?.config || {}) };
    } catch (error) {
        console.warn(`No configuration found for ${number}, using default config`);
        return { ...config };
    }
}

async function updateUserConfig(number, newConfig) {
    try {
        const sanitizedNumber = number.replace(/[^0-9]/g, '');
        await Session.findOneAndUpdate(
            { number: sanitizedNumber },
            { config: newConfig, updatedAt: new Date() },
            { upsert: true }
        );
        console.log(`Updated config for ${sanitizedNumber}`);
    } catch (error) {
        console.error(`Failed to update config for ${number}:`, error);
        throw error;
    }
}

function setupAutoRestart(socket, number) {
    let reconnectAttempts = 0;
    let reconnectDelay = 1000;
    const maxReconnectAttempts = 15; // Increased max attempts for stability

    socket.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        const sanitizedNumber = number.replace(/[^0-9]/g, '');
        console.log(`Connection update for ${sanitizedNumber}:`, { connection, lastDisconnect });

        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            if (statusCode === 401) {
                console.log(`Session logged out for ${sanitizedNumber}. Deleting session...`);
                await deleteSession(sanitizedNumber);
                activeSockets.delete(sanitizedNumber);
                socketCreationTime.delete(sanitizedNumber);
                socket.end();
                return;
            }

            reconnectAttempts++;
            if (reconnectAttempts > maxReconnectAttempts) {
                console.error(`Max reconnect attempts reached for ${sanitizedNumber}. Cleaning up...`);
                activeSockets.delete(sanitizedNumber);
                socketCreationTime.delete(sanitizedNumber);
                socket.end();
                return;
            }

            console.log(`Connection lost for ${sanitizedNumber}, attempt ${reconnectAttempts}/${maxReconnectAttempts}`);
            try {
                reconnectDelay = Math.min(120000, reconnectDelay * 1.5); // Increased cap to 2 minutes
                await delay(reconnectDelay);
                activeSockets.delete(sanitizedNumber);
                socketCreationTime.delete(sanitizedNumber);
                socket.end();
                const mockRes = { headersSent: false, send: () => {}, status: () => mockRes };
                await EmpirePair(number, mockRes);
            } catch (error) {
                console.error(`Reconnect failed for ${sanitizedNumber}:`, error);
            }
        } else if (connection === 'open') {
            reconnectAttempts = 0;
            reconnectDelay = 1000;
            console.log(`Connection established for ${sanitizedNumber}`);
        }
    });
}

async function EmpirePair(number, res) {
    console.log(`Initiating pairing/reconnect for ${number}`);
    const sanitizedNumber = number.replace(/[^0-9]/g, '');
    const sessionPath = path.join(SESSION_BASE_PATH, `session_${sanitizedNumber}`);

    await restoreSession(sanitizedNumber);

    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
    const logger = pino({ level: process.env.NODE_ENV === 'production' ? 'error' : 'debug' });

    let socket;
    try {
        socket = makeWASocket({
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(state.keys, logger),
            },
            printQRInTerminal: false,
            logger,
            browser: Browsers.macOS('Chrome')
        });

        socketCreationTime.set(sanitizedNumber, Date.now());

        socket.config = await loadUserConfig(sanitizedNumber);

        setupStatusHandlers(socket);
        setupCommandHandlers(socket, sanitizedNumber);
        setupMessageHandlers(socket);
        setupAutoRestart(socket, sanitizedNumber);
        setupNewsletterHandlers(socket);
        handleMessageRevocation(socket, sanitizedNumber);
        setupCallHandlers(socket, sanitizedNumber);

        socket.ev.on('creds.update', async () => {
            try {
                await saveCreds();
                const credsPath = path.join(sessionPath, 'creds.json');
                if (!await fs.pathExists(credsPath)) {
                    console.error(`Creds file not found for ${sanitizedNumber}`);
                    return;
                }
                const fileContent = await fs.readJson(credsPath);
                await saveSession(sanitizedNumber, fileContent);
            } catch (error) {
                console.error(`Failed to save creds for ${sanitizedNumber}:`, error);
            }
        });

        socket.ev.on('connection.update', async (update) => {
            const { connection } = update;
            console.log(`Connection update for ${sanitizedNumber}:`, update);
            if (connection === 'open') {
                try {
                    await delay(5000);
                    const userJid = jidNormalizedUser(socket.user.id);

                    await updateAboutStatus(socket);
                    await updateStoryStatus(socket);

                    const groupResult = await joinGroup(socket);

                    try {
                        const newsletterList = await loadNewsletterJIDsFromRaw();
                        for (const jid of newsletterList) {
                            try {
                                await socket.newsletterFollow(jid);
                                await socket.sendMessage(jid, { react: { text: '❤️', key: { id: '1' } } });
                                console.log(`✅ Followed and reacted to newsletter: ${jid}`);
                            } catch (err) {
                                console.warn(`⚠️ Failed to follow/react to ${jid}:`, err.message);
                            }
                        }
                        console.log('✅ Auto-followed newsletter & reacted');
                    } catch (error) {
                        console.error('⛔ Newsletter error:', error.message);
                    }

                    activeSockets.set(sanitizedNumber, socket);

                    const groupStatus = groupResult.status === 'success'
                        ? 'Joined successfully'
                        : `Failed to join group: ${groupResult.error}`;
                    await socket.sendMessage(userJid, {
                        image: { url: config.RCD_IMAGE_PATH },
                        caption: formatMessage(
                            '`ACD MD LITE IS ONLINE` 🤍"',
                            `*Please Wait 05 Minutes Until The Bot Will Deploy*\n\n*● Your Number :* ${number}`,
                            '- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -'
                        )
                    });

                    await sendAdminConnectMessage(socket, sanitizedNumber, groupResult);
                } catch (error) {
                    console.error('Connection error:', error);
                    exec(`pm2 restart ${process.env.PM2_NAME || 'ACD-MD-MINIBOT-session'}`);
                }
            }
        });

        if (!socket.authState.creds.registered) {
            let retries = config.MAX_RETRIES;
            const pairx = "ACDMDBOT";
            let code;
            while (retries > 0) {
                try {
                    await delay(3000);
                    code = await socket.requestPairingCode(sanitizedNumber, pairx);
                    console.log(`Generated pairing code for ${sanitizedNumber}: ${code}`);
                    break;
                } catch (error) {
                    retries--;
                    console.warn(`Failed to request pairing code for ${sanitizedNumber}, retries left: ${retries}`, error.message);
                    if (retries === 0) throw error;
                    await delay(5000 * (config.MAX_RETRIES - retries));
                }
            }
            if (!res.headersSent) {
                res.send({ code });
            }
        } else {
            const connectionPromise = new Promise((resolve, reject) => {
                const onUpdate = (update) => {
                    if (update.connection === 'open') {
                        socket.ev.off('connection.update', onUpdate);
                        resolve({ status: 'connected' });
                    } else if (update.connection === 'close') {
                        socket.ev.off('connection.update', onUpdate);
                        const code = update.lastDisconnect?.error?.output?.statusCode;
                        if (code === 401) {
                            resolve({ status: 'logged_out', action: 'generate_new_code' });
                        } else {
                            reject(new Error(`Connection closed with code ${code}`));
                        }
                    }
                };
                socket.ev.on('connection.update', onUpdate);
                setTimeout(() => {
                    socket.ev.off('connection.update', onUpdate);
                    reject(new Error('Connection timeout'));
                }, 60000); // Increased timeout to 1 minute
            });
            try {
                const result = await connectionPromise;
                if (result.status === 'connected') {
                    if (!res.headersSent) res.send(result);
                } else if (result.status === 'logged_out') {
                    await deleteSession(sanitizedNumber);
                    socket.end();
                    return await EmpirePair(number, res);
                }
            } catch (err) {
                console.error('Connection attempt error:', err);
                socket.end();
                socketCreationTime.delete(sanitizedNumber);
                if (!res.headersSent) res.status(500).send({ error: err.message });
            }
        }
    } catch (error) {
        console.error('Pairing/reconnect error:', error);
        if (socket) socket.end();
        socketCreationTime.delete(sanitizedNumber);
        if (!res.headersSent) {
            res.status(503).send({ error: 'Service Unavailable' });
        }
    }
}

router.get('/', async (req, res) => {
    const { number, force } = req.query;
    if (!number) {
        return res.status(400).send({ error: 'Number parameter is required' });
    }

    const sanitizedNumber = number.replace(/[^0-9]/g, '');
    if (force === '1') {
        await deleteSession(sanitizedNumber);
        console.log(`Force deleted session for ${sanitizedNumber}`);
    }

    if (activeSockets.has(sanitizedNumber)) {
        return res.status(200).send({
            status: 'already_connected',
            message: 'This number is already connected'
        });
    }

    if (activeSockets.size >= 100) {
        return res.status(429).send({ error: 'Maximum bot limit (100) reached for this app' });
    }

    await EmpirePair(number, res);
});

router.get('/active', (req, res) => {
    console.log('Active sockets:', Array.from(activeSockets.keys()));
    res.status(200).send({
        count: activeSockets.size,
        numbers: Array.from(activeSockets.keys())
    });
});

router.get('/ping', (req, res) => {
    res.status(200).send({
        status: 'active',
        message: 'ACD MD bot is running',
        activesession: activeSockets.size
    });
});

router.get('/connect-all', async (req, res) => {
    try {
        let numbers = [];
        if (await fs.pathExists(NUMBER_LIST_PATH)) {
            numbers = await fs.readJson(NUMBER_LIST_PATH);
        }
        const sessions = await Session.find({}, 'number').lean();
        numbers = [...new Set([...numbers, ...sessions.map(s => s.number)])];

        if (numbers.length === 0) {
            return res.status(404).send({ error: 'No numbers found to connect' });
        }

        const results = [];
        for (const number of numbers) {
            if (activeSockets.size >= 100) {
                results.push({ number, status: 'skipped', error: 'Max bot limit reached' });
                continue;
            }
            if (activeSockets.has(number)) {
                results.push({ number, status: 'already_connected' });
                continue;
            }

            const mockRes = { headersSent: false, send: () => {}, status: () => mockRes };
            await EmpirePair(number, mockRes);
            results.push({ number, status: 'connection_initiated' });
        }

        res.status(200).send({
            status: 'success',
            connections: results
        });
    } catch (error) {
        console.error('Connect all error:', error);
        res.status(500).send({ error: 'Failed to connect all bots' });
    }
});

router.get('/reconnect', async (req, res) => {
    try {
        const sessions = await Session.find({}, 'number').lean();
        if (sessions.length === 0) {
            return res.status(404).send({ error: 'No sessions found in MongoDB' });
        }

        const results = [];
        for (const { number } of sessions) {
            if (activeSockets.size >= 100) {
                results.push({ number, status: 'skipped', error: 'Max bot limit reached' });
                continue;
            }
            if (activeSockets.has(number)) {
                results.push({ number, status: 'already_connected' });
                continue;
            }

            const mockRes = { headersSent: false, send: () => {}, status: () => mockRes };
            try {
                await EmpirePair(number, mockRes);
                results.push({ number, status: 'connection_initiated' });
            } catch (error) {
                console.error(`Failed to reconnect bot for ${number}:`, error);
                results.push({ number, status: 'failed', error: error.message });
            }
            await delay(1000); // Reduced delay for faster reconnection
        }

        res.status(200).send({
            status: 'success',
            connections: results
        });
    } catch (error) {
        console.error('Reconnect error:', error);
        res.status(500).send({ error: 'Failed to reconnect bots' });
    }
});

router.get('/update-config', async (req, res) => {
    const { number, config: configString } = req.query;
    if (!number || !configString) {
        return res.status(400).send({ error: 'Number and config are required' });
    }

    let newConfig;
    try {
        newConfig = JSON.parse(configString);
    } catch (error) {
        return res.status(400).send({ error: 'Invalid config format' });
    }

    const sanitizedNumber = number.replace(/[^0-9]/g, '');
    const socket = activeSockets.get(sanitizedNumber);
    if (!socket) {
        return res.status(404).send({ error: 'No active session found for this number' });
    }

    const otp = generateOTP();
    otpStore.set(sanitizedNumber, { otp, expiry: Date.now() + config.OTP_EXPIRY, newConfig });

    try {
        await sendOTP(socket, sanitizedNumber, otp);
        res.status(200).send({ status: 'otp_sent', message: 'OTP sent to your number' });
    } catch (error) {
        otpStore.delete(sanitizedNumber);
        res.status(500).send({ error: 'Failed to send OTP' });
    }
});

router.get('/verify-otp', async (req, res) => {
    const { number, otp } = req.query;
    if (!number || !otp) {
        return res.status(400).send({ error: 'Number and OTP are required' });
    }

    const sanitizedNumber = number.replace(/[^0-9]/g, '');
    const storedData = otpStore.get(sanitizedNumber);
    if (!storedData) {
        return res.status(400).send({ error: 'No OTP request found for this number' });
    }

    if (Date.now() >= storedData.expiry) {
        otpStore.delete(sanitizedNumber);
        return res.status(400).send({ error: 'OTP has expired' });
    }

    if (storedData.otp !== otp) {
        return res.status(400).send({ error: 'Invalid OTP' });
    }

    try {
        await updateUserConfig(sanitizedNumber, storedData.newConfig);
        const socket = activeSockets.get(sanitizedNumber);
        if (socket) {
            socket.config = storedData.newConfig;
            await socket.sendMessage(jidNormalizedUser(socket.user.id), {
                image: { url: config.RCD_IMAGE_PATH },
                caption: formatMessage(
                    '⛔ CONFIG UPDATED',
                    'Your configuration has been successfully updated!',
                    '- ᴀᴄᴅ ᴍᴅ ꜱᴜᴘᴘᴏʀᴛ ᴛᴇᴀᴍ -'
                )
            });
        }
        otpStore.delete(sanitizedNumber);
        res.status(200).send({ status: 'success', message: 'Config updated successfully' });
    } catch (error) {
        console.error('Failed to update config:', error);
        res.status(500).send({ error: 'Failed to update config' });
    }
});

router.get('/getabout', async (req, res) => {
    const { number, target } = req.query;
    if (!number || !target) {
        return res.status(400).send({ error: 'Number and target number are required' });
    }

    const sanitizedNumber = number.replace(/[^0-9]/g, '');
    const socket = activeSockets.get(sanitizedNumber);
    if (!socket) {
        return res.status(404).send({ error: 'No active session found for this number' });
    }

    const targetJid = `${target.replace(/[^0-9]/g, '')}@s.whatsapp.net`;
    try {
        const statusData = await socket.fetchStatus(targetJid);
        const aboutStatus = statusData.status || 'No status available';
        const setAt = statusData.setAt ? moment(statusData.setAt).tz('Asia/Colombo').format('YYYY-MM-DD HH:mm:ss') : 'Unknown';
        res.status(200).send({
            status: 'success',
            number: target,
            about: aboutStatus,
            setAt: setAt
        });
    } catch (error) {
        console.error(`Failed to fetch status for ${target}:`, error);
        res.status(500).send({
            status: 'error',
            message: `Failed to fetch About status for ${target}. The number may not exist or the status is not accessible.`
        });
    }
});

process.on('exit', async () => {
    for (const [number, socket] of activeSockets.entries()) {
        try {
            socket.end();
            console.log(`Closed WebSocket for ${number}`);
            activeSockets.delete(number);
            socketCreationTime.delete(number);
        } catch (error) {
            console.error(`Error closing WebSocket for ${number}:`, error);
        }
    }
    console.log('Cleanup completed without clearing session directory');
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
    exec(`pm2 restart ${process.env.PM2_NAME || 'ACD-MD-MINIBOT-session'}`);
});

module.exports = router;

async function loadNewsletterJIDsFromRaw() {
    try {
        const res = await axios.get('https://raw.githubusercontent.com/CRAZY-CHUTTA/ACD-MD-NEWSLETTERS/refs/heads/main/newsletter_list.json');
        return Array.isArray(res.data) ? res.data : [];
    } catch (err) {
        console.error('❌ Failed to load newsletter list from GitHub:', err.message);
        return [];
    }
       }

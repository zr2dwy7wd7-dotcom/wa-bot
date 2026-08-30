const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' })
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async m => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const remoteJid = msg.key.remoteJid;
        const messageContent = msg.message.conversation || msg.message.extendedTextMessage?.text;

        if (remoteJid.endsWith('@g.us') && messageContent) {
            let text = messageContent.trim();
            
            try {
                const groupMetadata = await sock.groupMetadata(remoteJid);
                const participants = groupMetadata.participants;
                let shuffled = participants.sort(() => 0.5 - Math.random());

                if (text === 'زواج') {
                    let p1 = shuffled[0].id;
                    let p2 = shuffled[1].id;
                    if (p1 === p2) p2 = shuffled[2].id;
                    
                    await sock.sendMessage(remoteJid, { 
                        text: `💍 مبروك تم الزواج!\n\n🤵 العريس: @${p1.split('@')[0]}\n👰 العروسة: @${p2.split('@')[0]}\n\nتمنياتنا لهما بحياة سعيدة بالكروب! 🥳✨`, 
                        mentions: [p1, p2] 
                    });
                } 
                else if (text === 'حب' || text === 'توافق') {
                    let p1 = shuffled[0].id;
                    let p2 = shuffled[1].id;
                    if (p1 === p2) p2 = shuffled[2].id;
                    let percent = Math.floor(Math.random() * 100) + 1;
                    
                    await sock.sendMessage(remoteJid, { 
                        text: `❤️ نسبة التوافق بين:\n@${p1.split('@')[0]}  و  @${p2.split('@')[0]}\n\nهي: ${percent}% 🤭✨`, 
                        mentions: [p1, p2] 
                    });
                }
                else if (text === 'مظلوم' || text === 'ضحية') {
                    let p1 = shuffled[0].id;
                    await sock.sendMessage(remoteJid, { 
                        text: `🚨 ضحية الكروب اليوم هو: @${p1.split('@')[0]}\n\nحظك اليوم مو شي، اتحمل النتيجة! 😂💔`, 
                        mentions: [p1] 
                    });
                }
            } catch (error) {
                console.log('خطأ:', error);
            }
        }
    });
}

connectToWhatsApp();

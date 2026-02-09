const TelegramBot = require("node-telegram-bot-api");
const Frost = new (require("../functions/index.js"))();

module.exports = (wss) => {
    const bot = new TelegramBot(Frost.config.notifyToken, { polling: true });

    bot.on("message", async (msg) => {
        if(msg?.text == "/start-message-all") {
            let isAdmin = await Frost.database("all", "users", { type: 3, id: String(msg?.from?.id) });
            if(isAdmin.length == 0) return;

            let getAllUsers = await Frost.database("all", "users");
            for(var user of getAllUsers) {
                await Frost.message(user?.id, `Merhaba ${user?.username}!\nArkadaşlarını davet et ve birlikte bu heyecan verici oyunda yarışarak harika ödüller kazanın! Her davet ettiğin arkadaş sana ekstra bonuslar kazandıracak. Üstelik, arkadaşlarının davet ederek daha hızlı ilerleyebilir ve büyük ödüllerin sahibi olabilirsiniz. Bu maceraya katıl ve arkadaşlarınla birlikte eğlencenin tadını çıkar!`, {
                    reply_markup: {
                        inline_keyboard: [
                            [
                                {
                                    text: "Oyunu Başlat 🌟",
                                    web_app: {
                                        url: String(Frost?.config?.webappUrl || "")
                                    }
                                }
                            ]
                        ]
                    }
                });
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        } else if(String(msg?.text) == String("/stop")) {
            let isAdmin = await Frost.database("all", "users", { type: 3, id: String(msg?.from?.id) });
            if(isAdmin.length == 0) return;
            await Frost.notify("Sunucu Yeniden Başlatılıyor...", msg?.chat?.id);
            process.exit(1);
        } else if(String(msg?.text) == String("/status")) {
            let isAdmin = await Frost.database("all", "users", { type: 3, id: String(msg?.from?.id) });
            if(isAdmin.length == 0) return;

            let getAllUsers = await Frost.database("all", "users");
            return Frost.notify(`Total registered user: ${getAllUsers.length} | Now connected users: ${wss.clients.size}`, msg?.chat?.id);
        } 
    });
}

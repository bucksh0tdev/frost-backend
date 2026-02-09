const Frost = new (require("../functions/index.js"))();
module.exports = (server, wss) => {
    let connections = [];
    let sorting = {
        last: null,
        users: []
    };

    const refreshSort = async () => {
        var getSorting = await Frost.database("sort", "users", [
            { $match: { type: 1 } },
            { $group: { _id: "$id", price: { $max: "$price" }, date: { $first: "$date" }, autoClicker: { $first: "$autoClicker" } } },
            { $sort: { price: -1, date: 1 } },
            { $group: { _id: null, users: { $push: { id: "$_id", price: "$price", date: "$date", autoClicker: "$autoClicker" } } } },
            { $unwind: "$users" },
            { $group: { _id: "$users.id", price: { $first: "$users.price" }, date: { $first: "$users.date" }, autoClicker: { $first: "$users.autoClicker" } } },
            { $sort: { price: -1, date: 1 } }
        ]);

        let rank = 1;
        for (let i = 0; i < getSorting.length; i++) {
            var update = {}
            if (i > 0 && getSorting[i].price < getSorting[i - 1].price) {
                rank = i + 1;
            } else if (i > 0 && getSorting[i].price === getSorting[i - 1].price && getSorting[i].date > getSorting[i - 1].date) {
                rank = i + 1;
            }

            if(rank > 5) {
                update.sort = Number(rank + 1380483);
            } else {
                update.sort = Number(rank);
            }

            if(getSorting[i]?.autoClicker && getSorting[i]?.autoClicker > 0) update.price = Number(getSorting[i]?.price) + (Math.round(Frost.config.renew / 1000) * Number(getSorting[i]?.autoClicker));
                
            await Frost.database("update", "users", update, { id: String(getSorting[i]?._id) });
        }
    }


    if(!Frost.config.dev) {
        refreshSort();
        setInterval(() => refreshSort(), Frost.config.renew);
    }

    wss.on("connection", (ws, req) => {
        let user;
        let status = "connecting";

        const send = (message) => {
            try {
                ws.send(JSON.stringify(message));
            } catch(err) {
                err + "1";
            }
        }

        const quit = (message) => {
            try {
                status = "disconnected";
                send(message);
            } catch(err) {
                err + "1";
            }
        }

        const login = async(data) => {
            let getUser = await Frost.database("get", "users", { id: String(data?.id) });
            if(!getUser) {
                await Frost.avatarDownload(data?.id);
                let getAllUsers = await Frost.database("all", "users");

                getUser = await Frost.database("create", "users", {
                    id: String(data?.id),
                    username: String(data?.username ? data?.username : (data?.first_name) ? data?.first_name : "None"),
                    ip: req?.socket?.remoteAddress || "none",
                    sort: getAllUsers.length + 1380483 + 1,
                    date: new Date().getTime(),
                    lastlogin: new Date().getTime()
                });

                if(data?.invite && !isNaN(data?.invite) && String(data?.invite) != String(data?.id)) {
                    let getinvited = await Frost.database("get", "users", { id: String(data?.invite) });
                    if(getinvited) {
                        if(getinvited?.type == 1) {
                            await Frost.database("update", "users", {
                                price: Number(getinvited?.price) + 25000
                            }, { id: String(getinvited?.id) });
                        }

                        await Frost.database("update", "users", {
                            price: 10000
                        }, { id: String(data?.id) });

                        await Frost.database("create", "friends", {
                            user: String(data?.id),
                            invited: String(getinvited?.id),
                            date: new Date().getTime()
                        });
                    }
                }
                Frost.notify(`User (${getUser?.username}) registered to the server.`);
            } else {
                Frost.notify(`User (${getUser?.username}) logged to the server.`);
            }
            return getUser;
        }

        ws.on("message", async(hash) => {
            let message = await Frost.decryptor(hash);
            if(!message || !message?.type) return;
            if(status == "disconnected") return;
            if(Frost.config.dev) console.log(message)
            if(!user && status == "connecting") {
                if(message?.type != "login" || !message?.data || !message?.data?.id) return quit({ code: 302 });
                user = await login(message?.data);
                if(!user) return quit({ code: 303});
                let getAnotherLocation = connections.filter(x => x.user == user?.id);
                if(getAnotherLocation && getAnotherLocation.length > 0) {
                    for(var getanotherloc of getAnotherLocation) getanotherloc.quit({ code: 304 });
                    connections = connections.filter(x => x.user != user?.id);
                }
                connections.push({
                    user: String(user?.id),
                    quit
                });

                var updatedUser = await Frost.user(String(user?.id));
                send({
                    code: 200,
                    user: updatedUser
                });
                return status = "connected";
            }

            if(message?.type == "ping" && message?.user?.id) {
                var makro = false;

                let getUser = await Frost.database("get", "users", { id: String(message?.user?.id) });
                if(!getUser || isNaN(message?.user?.price)) return;

                var difference = Number(message?.user?.price) - Number(getUser?.price);

                if(difference > (getUser?.clicker * 60)) {
                    makro = true;
                    send({ code: 999, type: "error", message: "Makro Kullanımı Algılandı!" });
                }
                if(difference > 5000) return send({ code: 304 });

                if(Number(message?.user?.price) != Number(getUser?.price) && Number(message?.user?.price) > Number(getUser?.price) && difference > 0 && difference < (getUser?.clicker * 60))
                    await Frost.database("update", "users", {
                        price: Number(message?.user?.price)
                    }, { id: String(getUser?.id) });

                var updatedUser = await Frost.user(String(user?.id));

                let getAchievements = await Frost.database("all", "achievements", { user: String(getUser?.id) });

                const achievementTypes = [
                    { price: 250000, type: 6 },
                    { price: 100000, type: 5 },
                    { price: 50000, type: 4 },
                    { price: 25000, type: 3 },
                    { price: 10000, type: 2 },
                    { price: 5000, type: 1 }
                ];

                for (const achievement of achievementTypes) {
                    if (updatedUser?.price > achievement.price && !getAchievements.find(x => x?.type == achievement.type)) {
                        await Frost.database("create", "achievements", {
                            user: String(getUser?.id),
                            type: achievement.type,
                            date: new Date().getTime()
                        });
                        send({ code: 999, type: "success", message: "Yeni Bir Başarım Kazandın!" });
                    }
                }

                return send({
                    code: 305,
                    user: updatedUser,
                    force: makro
                });
            }

            if(message?.type == "upgrade" && message?.user?.id && message?.item) {
                let getUser = await Frost.database("get", "users", { id: String(message?.user?.id) });
                if(!getUser || (message?.item != "clicker" && message?.item != "autoclicker")) return;

                var nextlevel;
                if(message?.item == "clicker") {
                    if(getUser?.clicker >= 20) return send({ code: 999, type: "error", message: "Maximum Seviyeye Ulaştın!"})
                    nextlevel = ((Number(getUser?.clicker) || 1) + 1);
                    var itemPrice = nextlevel == 2 ? 10000 : nextlevel == 3 ? 25000 : nextlevel == 4 ? 50000 : nextlevel == 5 ? 100000 : nextlevel == 6 ? 250000 : nextlevel * 100000;
                    if(itemPrice > getUser?.price) return send({ code: 999, type: "error", message: "Yeterli Coin Yok!"});

                    await Frost.database("update", "users", {
                        clicker: Number(nextlevel),
                        price: Number(getUser?.price - itemPrice)
                    }, { id: String(getUser?.id) });
                } else if(message?.item == "autoclicker") {
                    if(getUser?.autoClicker >= 20) return send({ code: 999, type: "error", message: "Maximum Seviyeye Ulaştın!"})
                    nextlevel = Number((getUser?.autoClicker || 0) + 1);
                    var itemPrice = nextlevel == 1 ? 20000 : nextlevel == 2 ? 80000 : nextlevel == 3 ? 160000 : nextlevel == 4 ? 240000 : nextlevel == 5 ? 320000 : nextlevel == 6 ? 410000 : nextlevel * 100000;
                    if(itemPrice > getUser?.price) return send({ code: 999, type: "error", message: "Yeterli Coin Yok!"});

                    await Frost.database("update", "users", {
                        autoClicker: Number(nextlevel),
                        price: Number(getUser?.price - itemPrice)
                    }, { id: String(getUser?.id) });
                }

                var updatedUser = await Frost.user(String(user?.id));
                send({ 
                    code: 305, 
                    user: updatedUser,
                    force: true
                });

                Frost.notify(`User (${getUser?.username}) (${message?.item}) upgraded to level (${nextlevel || "Undefined"})`);
                return send({ code: 999, type: "success", message: "Başarıyla Geliştirildi!"})
            }

            if(message?.type == "sorting") {
                if(sorting?.last && (sorting?.last + 5000) > new Date().getTime()) return send({ code: 306, users: sorting?.users });

                var getSorting = await Frost.database("sort", "users", [
                    { $match: { type: 1 } },
                    {
                        $group: {
                            _id: "$id",
                            id: { $first: "$id" },
                            username: { $first: "$username" },
                            price: { $first: "$price" },
                            sort: { $max: "$sort" },
                            date: { $first: "$date" }
                        }
                    },
                    {
                        $sort: { sort: 1, date: 1 }
                    },
                    { $limit: 5 }
                ]);

                getSorting.map(x => x.avatar = String(`${Frost.config.url}/game/avatar/${x?.id}`));
                getSorting = getSorting.filter(x => x?.price != 0);

                sorting = { last: new Date().getTime(), users: getSorting }
                return send({ code: 306, users: sorting?.users });
            }

            if(message?.type == "achievements") {
                let getUser = await Frost.database("get", "users", { id: String(message?.user?.id) });
                if(!getUser) return;
                let getAchievements = await Frost.database("sort", "achievements", [
                    { $match: { user: String(getUser?.id) } },
                    {
                        $group: {
                            _id: "$_id",
                            user: { $first: "$user" },
                            type: { $first: "$type" },
                            date: { $first: "$date" }
                        }
                    },
                    {
                        $sort: { date: 1 }
                    }
                ]);
                
                return send({ code: 307, achievements: getAchievements });
            }

            if(message?.type == "coupon") {
                let getUser = await Frost.database("get", "users", { id: String(message?.user?.id) });
                if(!getUser || !message?.code) return;

                let couponFind = await Frost.database("get", "coupon", { code: String(message?.code) });
                if(!couponFind) return send({ code: 999, type: "error", message: "Kupon Geçersiz!"}); 

                let coupon = await Frost.database("get", "already", { type: "coupon", user: String(message?.user?.id), code: String(couponFind?.code) });
                if(coupon) return send({ code: 999, type: "error", message: "Kupon Zaten Kullanıldı!"});

                await Frost.database("create", "already", {
                    user: String(message?.user?.id),
                    code: String(couponFind?.code),
                    type: "coupon",
                    date: new Date().getTime()
                });

                await Frost.database("update", "users", {
                    price: Number(getUser?.price + Number(couponFind?.price))
                }, { id: String(getUser?.id) });
                
                var updatedUser = await Frost.user(String(user?.id));
                send({
                    code: 305, 
                    user: updatedUser,
                    force: true
                });

                Frost.notify(`User (${getUser?.username}) coupon (${couponFind?.code}) used!`);
                return send({ code: 999, type: "success", message: "Kupon Başarıyla Kullanıldı!"});
            }
        });

        ws.on("close", () => {
            if(user?.username) {
                Frost.notify(`User (${user?.username}) disconnected!`);
            }
        });
    });

    server.on("upgrade", (request, socket, head) => {
        if (request?.url === "/websocket") {
            wss.handleUpgrade(request, socket, head, (ws) => {
                wss.emit("connection", ws, request);
            });
        } else {
            socket.destroy();
        }
    });
}
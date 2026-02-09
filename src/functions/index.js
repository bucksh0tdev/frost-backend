const axios = require("axios");
const path = require("path");
const fs = require("fs");
const nextcryptr = (config) => import("next-cryptr").then(({ NextCryptr }) => new NextCryptr(config));
module.exports = function() {
    this.config = require("../config.js");
    this.api = `https://api.telegram.org/bot${this.config?.token}`;
    this.notifyApi = `https://api.telegram.org/bot${this.config?.notifyToken}`;

    this.database = async function (type, mymodel, data = {}, extra = {}) {
        let getmodel = require(`../databases/${mymodel}.js`);
        if(type == "create") {
            const doc = await getmodel.findOne(data).lean();
            if (doc) {
                return doc;
            } else {
                var docc = await getmodel.create(data);
                return docc;
            }
        } else if (type == "delete") {
            await getmodel.deleteOne(data);
            return;
        } else if (type == "update") {
            const doc = await getmodel.findOneAndUpdate(extra, data);
            if (doc) {
                return doc;
            } else {
                return false;
            }
        } else if (type == "get") {
            const doc = await getmodel.findOne(data, extra).lean();
            if(doc) {
                return {...doc};
            } else { 
                return null; 
            }
        } else if (type == "all") {
            const cursor = await getmodel.find(data).cursor();
            var res = [];
            for (let doc = await cursor.next(); doc != null; doc = await cursor.next()) {
                res.push(doc);
            }
            return res || null;
        } else if (type == "sort") {
            const sorted = await getmodel.aggregate(data);
            return sorted || [];
        }
    }

    this.message = async(chat, message, options = {}) => {
        return await axios.post(`${this.api}/sendMessage`, { 
            chat_id: String(chat),
            text: String(message),
            ...options
        }).catch(err => false);
    }

    this.decryptor = async(data) => {
        return new Promise(async(res) => {
            if(!data) return res(false);
        
            var dataRes = false;
            var error = false;
            try {
                let cipherCreate = await nextcryptr({
                    secret: Buffer.from(this.config.secret).toString("base64")
                });
    
                dataRes = await cipherCreate.decryptString(String(data))
                dataRes = JSON.parse(dataRes);
                if(dataRes?.date + 2000 <= new Date().getTime()) error = true;
            } catch (err) {
                err + "1";
                error = true;
            }
    
            if(error || !dataRes) return res(false);
            return res(dataRes);
        });
    }

    this.avatarGet = async(id) => {
        return new Promise(async(res) => {
            let avatarGet = await axios.post(`${this.api}/getUserProfilePhotos`, {
                user_id: String(id)
            }).catch(err => false);
            if(!avatarGet || !avatarGet?.data?.ok) return res(false);

            if(!avatarGet || !avatarGet?.data?.result?.photos || !Array.isArray(avatarGet?.data?.result?.photos) || !Array.isArray(avatarGet?.data?.result?.photos[0])) return res(false);

            let getAvatar = avatarGet?.data?.result?.photos[0][0]?.file_id;

            let fileGet = await axios.post(`${this.api}/getFile`, {
                file_id: String(getAvatar)
            }).catch(err => false);
            if(!fileGet || !fileGet?.data?.ok || !fileGet?.data?.result?.file_path) return res(false);

            return res(`https://api.telegram.org/file/bot${this.config.token}/${fileGet?.data?.result?.file_path}`);
        });
    }

    this.avatarDownload = async(id) => {
        return new Promise(async(res) => {
            let avatarGet = await axios.post(`${this.api}/getUserProfilePhotos`, {
                user_id: String(id)
            }).catch(err => false);
            if(!avatarGet || !avatarGet?.data?.ok) return res(false);

            if(!avatarGet || !avatarGet?.data?.result?.photos || !Array.isArray(avatarGet?.data?.result?.photos) || !Array.isArray(avatarGet?.data?.result?.photos[0])) return res(false);

            let getAvatar = avatarGet?.data?.result?.photos[0][0]?.file_id;

            let fileGet = await axios.post(`${this.api}/getFile`, {
                file_id: String(getAvatar)
            }).catch(err => false);
            if(!fileGet || !fileGet?.data?.ok || !fileGet?.data?.result?.file_path) return res(false);

            try {
                const writer = fs.createWriteStream(path.join(__dirname, `/../../avatars/${id}.png`));
                if(!writer) return res(false);
                const response = await axios({
                    url: `https://api.telegram.org/file/bot${this.config.token}/${fileGet?.data?.result?.file_path}`,
                    method: "GET",
                    responseType: "stream"
                });
            
                response.data.pipe(writer);
            
                writer.on("finish", () => res(true));
                writer.on("error", () => res(false));
            } catch(err) {
                console.log(err)
                res(false);
            }
        });
    }

    this.user = async(id) => {
        let getUser = await this.database("get", "users", { id: String(id) });
        if(!getUser) return false;

        let allinvites = await this.database("all", "friends", { invited: String(getUser?.id) });

        return {
            id: String(getUser?.id),
            username: String(getUser?.username),
            type: Number(getUser?.type),
            avatar: String(`${this.config.url}/game/avatar/${getUser?.id}`),
            price: Number(getUser?.price) || 0,
            clicker: Number(getUser?.clicker) || 0,
            autoClicker: Number(getUser?.autoClicker) || 0,
            sort: Number(getUser?.sort),
            invited: Number(allinvites.length)
        };
    }

    this.notify = async(message, user = false) => {
        let getAdmins = await this.database("all", "users", { type: 3 });
        if(!getAdmins) return;
        if(this.config.dev) return;

        if(!user) {
            for(let i = 0; i < getAdmins.length; i++) {
                return await axios.post(`${this.notifyApi}/sendMessage`, { 
                    chat_id: String(getAdmins[i]?.id),
                    text: String(message)
                }).catch(err => false);
            }
        } else {
            return await axios.post(`${this.notifyApi}/sendMessage`, { 
                chat_id: String(user),
                text: String(message)
            }).catch(err => false);
        }
    }

}
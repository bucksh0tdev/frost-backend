const express = require("express");
const fs = require("fs");
const path = require("path");
const Frost = new (require("../functions/index.js"))();
const Game = express.Router();

Game.all("/avatar/:userid", async(req, res) => {
    try {
        if (!req?.params?.userid) return res.json({ code: 301 });
        let getUser = await Frost.database("get", "users", { id: Number(req?.params?.userid) });
        if (!getUser) return res.json({ code: 302 });

        const avatarPath = path.join(__dirname, `/../../avatars/${getUser?.id}.png`);

        if (!fs.existsSync(avatarPath)) return res.json({ code: 303 });
        
        res.sendFile(avatarPath);
    } catch(err) {
        err + "1";
        return res.json({ code: 999 });
    }
});

module.exports = Game;
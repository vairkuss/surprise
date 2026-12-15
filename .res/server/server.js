/* Surprise Server */

import http from "http";

import DataStorage from "./storage.mjs";
import FileLoader from "./loader.mjs";
import RequestResponder from "./sender.mjs";


if (process.argv.length < 3) {
    console.error("$ Port not specified");
    process.exit();
}
const PORT = process.argv[2];
const CWD = process.cwd();
const fl = new FileLoader(CWD);


const SERVER = http.createServer(async (req, res) => {
    const rr = new RequestResponder(req, res);
    const notFound = function() {
        const file = fl.response(404);
        rr.sendFile(file);
    }
    let body = '';
    
    switch(req.url) {
        case "/favicon.ico":
            rr.sendText("no favicon");
        break;
            
        case "/":
        case "/25285":
            rr.sendFile(fl.html("INFILAXY"));
        break;
        
        case "/presentation":
            rr.sendFile(fl.html("WHOAMIXY"));
        break;
        
        case "/collection":
            rr.sendFile(fl.html("SHELFAXY"));
        break;
        
        case "/proposition":
            rr.sendFile(fl.html("BEASTAXY"));
        break;
        
        case "/4eRn1j_kW@dr4T":
            rr.sendFile(fl.html("BL4CKSQR"));
        break;
            
        case "/preview":
            rr.sendFile(fl.html("preview"));
        break;
        
        
        case "/get/beast":
            rr.sendObj(DataStorage.beast);
        break;
            
        case "/post/data":
            if (req.method !== "POST") return notFound();
            req.on("data", data => body += data);
            req.on("end", () => {
                const page = body;
                const data = DataStorage.gather(page);
                rr.sendObj(data);
            });
        break;
        
        case "/post/save":
            if (req.method !== "POST") return notFound();
            req.on("data", data => body += data);
            req.on("end", () => {
                const save = JSON.parse(body);
                DataStorage.writeSave(save);
                rr.sendText("save updated");
            });
        break;        
        
        case "/shutdown":
            const timestamp = Date.now();
            const closingTime = new Date(timestamp).toLocaleTimeString("ru-RU");
            rr.sendFile(fl.response(503));
            setTimeout(() => {
                console.info(`\n$ [${closingTime}] Server shutdown`); 
                process.exit();
            }, 1200);
        break;
            
        default:
            const href = req.url.slice(1);
            rr.sendFile(fl.file(href));
        break;
    }
});


DataStorage.load(fl);
SERVER.listen(PORT, () => {
    const timestamp = Date.now();
    const launchingTime = new Date(timestamp).toLocaleTimeString("ru-RU");
    console.log(`\n$ [${launchingTime}] Server listening on port ${PORT}`);
});

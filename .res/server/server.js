import http from "http";
import path from "path";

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
        rr.sendData(file);
    }
    const sendPage = title => {
        const page = fl.html(title);
        rr.sendData(page);
    };
    let body = '';
    
    switch(req.url) {
        case "/favicon.ico":
            rr.sendText("no favicon");
        break;
            
        case "/":
        case "/25285":
            console.log(`\ngovn1\n\n${fl.html("INFILAXY").data}\n\ngovn1\n`)
            sendPage("INFILAXY");
        break;
        
        case "/presentation":
            sendPage("WHOAMIXY");
        break;
        
        case "/collection":
            sendPage("SHELFAXY");
        break;
        
        case "/proposition":
            sendPage("BEASTAXY");
        break;
        
        case "/4eRn1j_kW@dr4T":
            sendPage("BL4CKSQR");
        break;
            
        case "/preview":
            sendPage("preview");
        break;
            
        case "/test":
            const testPath = path.join("local", "pages", "test", "test.html");
            const testHTML = fl.txt(testPath);
            rr.sendData({ data: testHTML, ext: "html", code: 200 });
        break;
        
        
        case "/get/beast":
            rr.sendObj(DataStorage.beast);
        break;
            
        case "/post/meta":
            if (req.method !== "POST") return notFound();
            req.on("data", data => body += data);
            req.on("end", () => {
                const meta = DataStorage.gather(body);
                rr.streamObj(meta);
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
            const closingTime = new Date(Date.now()).toLocaleTimeString("ru-RU");
            rr.sendData(fl.response(503));
            setTimeout(() => {
                console.info(`\n$ [${closingTime}] Server shutdown`); 
                process.exit();
            }, 1200);
        break;
            
        default:
            const href = req.url.slice(1);
            rr.sendData(fl.file(href));
        break;
    }
});


DataStorage.load(fl);
SERVER.listen(PORT, () => {
    const launchingTime = new Date(Date.now()).toLocaleTimeString("ru-RU");
    console.log(`\n$ [${launchingTime}] Server listening on port ${PORT}`);
});

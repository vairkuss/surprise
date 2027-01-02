import path from "path";
import fs from "fs";
import ds from "./storage.mjs";


export default class FileLoader {
    
    constructor(cwd) {
        this.cwd = cwd;
        this.scripts = this.#scripts();
    }
    
    #scripts() {
        const scriptsPath = path.join("client", "modules");
        const script = src => `<script type="module" src="${src}"></script>`;
        return this.folder(scriptsPath).reduce((scripts, ctl) => {
            return scripts + script(`client/modules/${ctl}/${ctl}.js`); 
        }, '');
    }
    
    #styles(title) {
        const link = url => `<link rel="stylesheet" href="${url}">`
        const styleFolder = (...pathParts) => {
            const styleDirPath = path.join(...pathParts);
            return this.folder(styleDirPath).reduce((styles, css) => {
                const url = pathParts.concat(css).join('/');
                return styles + link(url);
            }, '');
        };
        const common = styleFolder("client", "styles");
        const page = styleFolder("local", "pages", title, "styles");
        return common + page;
    }
    
    #defs(title) {
        const defsPath = path.join("local", "pages", title, "defs.svg");
        return this.txt(defsPath);
    }

    checkPath(href) {
        if (!fs.existsSync(href)) return 404;
        if (!path.resolve(href).startsWith(this.cwd)) return 403;
    }
    
    folder(href, options) {
        const code = this.checkPath(href);
        return code
            ? [`${code}:${href}`]
            : fs.readdirSync(href, options);
    }

    file(href) {
        const code = this.checkPath(href);
        const ext = path.extname(href).slice(1);
        if (code) return this.response(code, ext);
        const data = fs.readFileSync(href);
        return { data, ext, code: 200 };
    }
    
    utf8(href) {
        const file = this.file(href);
        if (file.code !== 200) return file;
        file.data = file.data.toString("utf-8");
        return file;
    }
    
    txt(href) {
        const file = this.utf8(href);
        return file.code === 200 ? file.data : '';
    }
    
    json(href) {
        const data = this.txt(href);
        try {
            return data ? JSON.parse(data) : null;
        } catch (e) {
            const errorTime = new Date(Date.now()).toLocaleTimeString("ru-RU");
            console.error(`$ [${errorTime}] <500> LOADER JSON PARSE ERROR: ${e}`);
        }
    }

    html(title) {
        const contentPath = path.join("local", "pages", title, "page");
        const content = this.utf8(contentPath);
        if (content.code !== 200) return content;
        const pagePath = path.join("client", "framework", "page.html");
        const file = this.utf8(pagePath);
        file.data = file.data
        .split('DOCUMENT').join(title)
        .split('styles go here').join(this.#styles(title))
        .split('defs go here').join(this.#defs(title))
        .split('content goes here').join(content.data)
        .split('scripts go here').join(this.scripts);
        return file;
    }
    
    response(code, ext) {
        const message = {
            403: "Доступ запрещён",
            404: "Ресурс не найден",
            500: "Ошибка сервера",
            503: "Отключение сервера",
            default: "Ответ от сервера"
        }
        if (ext === "html") {
            const page = this.html("RESPONSE");
            page.data = page.data
            .split("CODE").join(code)
            .split("MESSAGE").join(message[code] ?? message.default);
            page.code = code;
            return page;
        }
        return { data: message[code], code, ext }
    }
}

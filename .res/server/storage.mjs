import path from "path";
import fs from "fs";


class NodeCollection {

    __NAMES = [];

    walk() {
        return this.__NAMES.map(name => {
            return this[name].walk?.() || this[name];
        })
    }
    
    add(href, data) {
        const [name, ...rest] = href.split('/');
        if (!this.__NAMES.includes(name)) {
            this.__NAMES.push(name);
        }
        if (!rest.length) {
            this[name] = data ?? href;
        } else {
            this[name] ??= new NodeCollection();
            this[name].add(rest.join('/'), data ?? href);
        }
    }
    
    followPath(href) {
        return href.split('/').reduce((folder, name) => {
            return folder?.[name];
        }, this);
    }

    merge(root) {
        root.__NAMES.forEach(name => {
            if (root[name] instanceof String) {
                this[name] ??= root[name];
            } else if (this[name] && typeof this[name] === "object") {
                this[name].merge(root[name]);
            } else {
                this[name] ??= Object.create(Object.getPrototypeOf(this));
                Object.assign(this[name], root[name]);
            }
        });
    }

    assign(obj) {
        for (const name in obj) {
            this.add(name, obj[name]);
        }
    }
}


export default class DataStorage {
    
    static #savePath = path.join("local", "data", "save.json");
    
    static #loadSave() {
        this.save = this.fl.json(this.#savePath);
        if (this.save) return;
        this.writeSave();
    }

    static writeSave(save) {
        this.save = Object.assign({
            stage: 0,
            talked: {},
            lists: {},
            highest: [],
            best: 0
        }, this.save, save);
        fs.writeFileSync(this.#savePath, JSON.stringify(this.save));
    }

    static #loadDialogues() {
        const dialoguesPath = path.join("local", "data", "dialogues.json");
        this.dialogues = this.fl.json(dialoguesPath);
    }
    
    static #loadRoot(dirPath, func) {
        const ents = this.fl.folder(dirPath, { recursive: true, withFileTypes: true });
        const root = new NodeCollection();
        ents.forEach(ent => {
            if (!ent.isFile()) return;
            const filePathNames = ent.parentPath.split(path.sep).concat(ent.name);
            const fileData = func?.(filePathNames.join(path.sep)) || filePathNames;
            root.add(filePathNames.join("/"), fileData);
        });
        return root.followPath(dirPath.replaceAll('\\', '/'));
    }

    static #loadPages() {
        const pagesPath = path.join("local", "pages");
        const pages = this.#loadRoot(pagesPath);
        this.pages = pages.__NAMES.reduce((root, name) => {
            const { res } = pages[name];
            root.add(name, res ?? new NodeCollection());
            return root;
        }, new NodeCollection());
    }

    static #loadIcons() {
        const iconsPath = path.join("local", "icons");
        const { named, random } = this.#loadRoot(iconsPath);
        this.icons = {
            named: named.__NAMES.reduce((buffer, name) => {
                buffer[name] = named[name].toString("utf-8");
                return buffer;
            }, {}),
            random: random.__NAMES.map(name => {
                return random[name].toString("utf-8");
            })
        }
    }
    
    static #loadChars() {
        const charsPath = path.join("local", "chars");
        this.chars = this.#loadRoot(charsPath);
    }
    
    static #loadMusic() {
        const namePath = path.join("local", "data", "collection.csv");
        const csv = this.fl.txt(namePath);
        for (let i = 1; i < csv.length; i++) {
            
        }
    }

    static load(loader) {
        this.fl = loader;
        this.#loadSave();
        this.#loadDialogues();
        this.#loadPages();
        this.#loadIcons();
        this.#loadChars([
            "chars"
        ]);
    }
    
    static gather(pageTitle) {
        const pageContent = this.fl.html(pageTitle);
        if (pageContent.code !== 200) {
            const errorTime = new Date(Date.now()).toLocaleTimeString("ru-RU");
            console.error(`$ [${errorTime}] <500> STORAGE GATHER ERROR: PAGE "${pageTitle}" NOT FOUND`);
            return;
        }
        const meta = new NodeCollection();

        ["save", "icons", "music"].forEach(key => {
            meta.add(key, this[key]);
        });
        meta.merge(this.pages[pageTitle]);

        const dialogues = this.dialogues[this.save.stage][pageTitle];
        if (dialogues) {
            const chars = dialogues.chars.map(name => this.#loadChars[name]);
            meta.assign({ dialogues, chars });
        }
        return meta;
    }
}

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
        const [name, ...rest] = href.replaceAll(/\.[^/]*$|\./g, '').split('/');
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
        const destination = href.replaceAll('\\', '/');
        const { dir, name } = path.parse(destination);
        return dir.split('/').concat(name).reduce((folder, name) => {
            return folder?.[name];
        }, this);
    }

    merge(root) {
        root.__NAMES.forEach(name => {
            if (root[name] instanceof String) {
                this[name] ??= root[name];
            } else if (this[name] instanceof Object) {
                this[name].merge(root[name]);
            } else {
                this[name] ??= Object.create(Object.getPrototypeOf(this));
                for (const name of root.__NAMES) {
                    this.add(name, root[name]);
                }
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

    static #loadJSON(fileName) {
        const dialoguesPath = path.join("local", "data", `${fileName}.json`);
        this[fileName] = this.fl.json(dialoguesPath);
    }
    
    static #loadFolder(folderName) {
        const dirPath = path.join("local", folderName);
        const ents = this.fl.folder(dirPath, { recursive: true, withFileTypes: true });
        const root = new NodeCollection();
        ents.forEach(ent => {
            if (!ent.isFile()) return;
            const filePath = ent.parentPath.split(path.sep).concat(ent.name).join('/');
            root.add(filePath);
        });
        this[folderName] = root.followPath(dirPath);
    }

    static #loadPages() {
        this.#loadFolder("pages");
        this.pages.__NAMES.forEach(name => {
            this.pages[name] = this.pages[name].res ?? new NodeCollection();
        });
    }

    static #loadIcons() {
        this.#loadFolder("icons");
        this.icons.named.__NAMES.forEach(name => {
            this.icons.named[name] = fs.readFileSync(this.icons.named[name]).toString("utf-8");
        }, {});
        this.icons.random = this.icons.random.__NAMES.map(name => {
            return fs.readFileSync(this.icons.random[name]).toString("utf-8");
        });
    }

    static load(loader) {
        this.fl = loader;
        this.#loadSave();
        this.#loadPages();
        this.#loadIcons();
        this.#loadJSON("music");
        this.#loadJSON("dialogues");
        this.#loadFolder("chars");
    }
    
    static gather(pageTitle) {
        const pageContent = this.fl.html(pageTitle);
        if (pageContent.code !== 200) {
            const errorTime = new Date(Date.now()).toLocaleTimeString("ru-RU");
            console.error(`$ [${errorTime}] <500> STORAGE GATHER ERROR: PAGE "${pageTitle}" NOT FOUND`);
            return;
        }
        const res = new NodeCollection();

        ["save", "icons", "music"].forEach(key => {
            res.add(key, this[key]);
        });
        res.merge(this.pages[pageTitle]);

        const dialogues = this.dialogues[this.save.stage][pageTitle];
        if (dialogues) {
            const chars = dialogues.chars.reduce((obj, name) => {
                obj[name] = this.chars[name];
                return obj;
            }, {});
            res.assign({ dialogues, chars });
        }
        return res;
    }
}

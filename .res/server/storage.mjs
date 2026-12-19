/* Data Storage */

import path from "path";
import fs from "fs";


class NodeCollection {

    __NAMES = new Set();
    
    #parseNames(href) {
        const { name, dir } = path.parse(href);
        const camelCase = name.replace(/-(\w)/g, (_, x) => x.toUpperCase());
        const delimeters = camelCase.replaceAll("-", "_");
        const validKeyName = delimeters.replace(/^(\d)/, "A$1");
        return dir.split('/').concat(validKeyName).filter(Boolean);
    }
    
    constructor(href, data) {
        if (href) this.add(href, data);
    }
    
    add(href, data) {
        const [name, ...rest] = this.#parseNames(href);
        this.__NAMES.add(name);
        if (!rest.length) {
            this[name] = data ?? href;
        } else if (this[name]) {
            this[name].add(rest.join('/'), data ?? href);
        } else {
            this[name] = new NodeCollection(rest.join('/'), data ?? href);
        }
    }
    
    get(href) {
        return this.#parseNames(href).reduce((folder, name) => {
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
}


export default class DataStorage {
    
    static #savePath = path.join("local", "data", "save.json");
    
    static #loadSave() {
        this.save = this.fl.json(this.#savePath);
        if (!this.save) {
            this.writeSave();
        }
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
    
    static #loadRoot(dirPath) {
        const ents = this.fl.folder(dirPath, { recursive: true, withFileTypes: true });
        const root = new NodeCollection();
        ents.forEach(ent => {
            if (ent.isFile()) {
                const parentPath = ent.parentPath.replace(/\\/g, '/');
                const filePath = `/${parentPath}/${ent.name}`;
                root.add(filePath);
            }
        });
        return root.get(dirPath);
    }
    
    static #loadMap(map) {
        const common = {}
        map.forEach(name => {
            const namePath = path.join("local", name);
            common[name] = this.#loadRoot(namePath);
        });
    }

    static load(loader) {
        this.fl = loader;

        this.#loadSave();
        const dialoguesPath = path.join("local", "data", "dialogues.json");
        this.dialogues = this.fl.json(dialoguesPath);
        
        this.#loadMap([
            "pages",
            "chars",
            "icons",
            "sounds",
            "scenes"
        ]);
    }

    static #get(keys) {
        return keys.reduce((obj, key) => {
            obj[key] = this[key];
            return obj;
        }, {});
    }
    
    static gather(pageTitle) {
        const pageHTML = this.fl.html(pageTitle);
        if (pageHTML.code !== 200) return;
        
        const meta = new NodeCollection();

        ["save", "icons", "music"].forEach(key => {
            meta[key] = this[key];
        });

        meta.merge(this.pages[pageTitle]);

        const charNames = pageHTML.data.match(/(?<=id=").+?(?="\s+class="character")/g)
        
        if (charNames.length) {
            const chars = charNames.reduce((folder, name) => {
                folder[name] = this.chars[name];
                return folder;
            }, {});

            const replicas = this.dialogues[this.save.stage][pageTitle];
            Object.assign(meta, { chars, replicas });
        }
        return Object.assign(meta, {
            save,
            chars: chars.reduce((chars, name) => {
                chars[name] = this.chars[name];
                return chars;
            }, {})
        })
    }
}
// 
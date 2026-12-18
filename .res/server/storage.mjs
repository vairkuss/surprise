/* Data Storage */

import path from "path";
import fs from "fs";


class NodeCollection {

    __NAMES = new Set();
    
    #parseNames(href) {
        const { name, dir } = path.parse(href);
        const icon = name.replace(/-(.)/g, (_, x) => x.toUpperCase());
        const rawNames = dir.split('/').concat(icon);
        const parsed = rawNames.reduce((names, name) => {
            if (name) names.push(name);
            return names;
        }, []);
        console.log("parsed: ", parsed);
        return parsed;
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
}


export default class DataStorage {
    
    static #savePath = path.join("local", "data", "save.json");
    
    static #loadSave() {
        this.save = this.fl.json(this.#savePath);
        if (!this.save) {
            this.writeSave({
                stage: 0,
                talked: {},
                lists: {},
                highest: [],
                best: 0
            });
        }
    }

    static writeSave(save) {
        Object.assign(this.save, save);
        const saveData = JSON.stringify(this.save);
        fs.writeFileSync(this.#savePath, saveData);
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
        return root.get( dirPath);
    }
    
    static #loadMap(map) {
        const common = {}
        map.forEach(name => {
            const namePath = path.join("local", name);
            common[name] = this.#loadRoot()
        });
    }

    static load(loader) {
        this.fl = loader;

        this.#loadSave();
        const dialoguesPath = path.join("local", "data", "dialogues.json");
        this.dialogues = fl.json(dialoguesPath);
        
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
        const page = this.fl.html(pageTitle);
        if (page.code !== 200) return;
        
        const charNames = page.data.match(/(?<=id=").+?(?="\s+class="character")/g)
        const chars = charNames.reduce((folder, name) => {
            folder[name] = this.chars[name];
            return 
        }, {});
        
        ["save", "icons", "sounds", "models"].reduce((common, folder) => {
            common[folder] = Object.assign(this[folder], this.pages[pageTitle][folder]);
        }, {});

        {
            save,
            chars
        }

        if (chars.length) {
            Object.assign(meta, {

            })
        }
        return Object.assign(meta, {
            save,
            chars: chars.reduce((chars, name) => {
                chars[name] = this.chars[name];
                return chars;
            }, {})
        })
            }, {})
        })
    }
}
// 
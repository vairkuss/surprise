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
    static #loadKeys = [
            "data",
            "pages",
            "chars",
            "icons",
            "sounds",
            "scenes"
        ];

    static #loadKeys = [
            "data",
            "pages",
            "chars",
            "icons",
            "sounds",
            "scenes"
        ];

    static writeSave(save) {
        Object.assign(this.save, save);
        const saveData = JSON.stringify(this.save);
        fs.writeFileSync(this.#savePath, saveData);
    }
    
    static #loadRoot(dirPath) {
        const ents = this.fl.folder(dirPath, { recursive: true, withFileTypes: true });
        const root = ents.reduce((root, ent) => {
            if (ent.isFile()) {
                const parentPath = ent.parentPath.replace(/\\/g, '/');
                const filePath = `/${parentPath}/${ent.name}`;
                root.add(filePath);
            }
            return root;
        }, new NodeCollection());
        return root.get(dirPath);
    }
    
    static #loadMap(map) {
        const common = new NodeCollection()
        map.array.forEach(name => {
            common.add(path.join("local", name));
        });
        Object.assign(this, common);
    }

    static load(loader) {
        this.fl = loader;
        this.#loadMap();
        if (!fs.existsSync(this.#savePath)) {
            this.writeSave({
                stage: 0,
                talked: {},
                lists: {},
                highest: [],
                best: 0
            });
        }
    }

    static #gatherMap(map) {
        return map.reduce((obj, key) => {
            obj[key] = this[key];
            return obj;
        }, {});
    }
    
    static gather(pageTitle) {
        const page = this.fl.html(pageTitle);
        if (page.code !== 200) return;
         
        const chars = page.data.match(/(?<=id=").+?(?="\s+class="character")/g);

        {
            save: this.save,
            chars: chars.map(name => this.chars[name])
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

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
    static save = {
        stage: 0,
        talked: {},
        lists: {},
        highest: [],
        best: 0
    }

    static #loadSave() {
        if (fs.existsSync(this.#savePath)) {
            const localSave = this.fl.json(this.#savePath);
            Object.apply(this.save, localSave);
        }
        this.writeSave();
    }
    
    static writeSave(save) {
        if (save) Object.assign(this, { save });
        const data = JSON.stringify(this.save);
        fs.writeFileSync(this.#savePath, data);
    }
    
    static #loadDialogues() {
        const dialoguesPath = path.join("local", "data", "dialogues.json");
        return this.fl.json(dialoguesPath);
    }
    
    static #loadRoot(dirPath) {
        const ents = this.fl.folder(dirPath, { recursive: true, withFileTypes: true });
        const root = ents.reduce((root, ent) => {
            if (ent.isFile()) {
                const parentPath = ent.parentPath.replace(/\\/g, '/');
                const filePath = `/${parentPath}/${ent.name}`;
                console.log("filePath:", filePath);
                root.add(filePath);
            }
            return root;
        }, new NodeCollection());
        console.log(JSON.stringify(root, undefined, 4), dirPath);
        return root.get(dirPath);
    }
    
    static #loadIcons() {
        const iconsPath = path.join("local", "icons");
        const iconsRoot = this.#loadRoot(iconsPath);
        console.log(iconsRoot, iconsPath);
        this.icons = {
            random: Object.values(iconsRoot.random).map(href => this.fl.txt(href)),
            named: Object.keys(iconsRoot.named).reduce((named, icon) => {
                named[icon] = this.fl.txt(iconsRoot.named[icon]);
                return named;
            }, {})
        }
    }

    static load(loader) {
        this.fl = loader;
        this.#loadSave();
        this.#loadDialogues();
        this.#loadIcons();
        this.#loadMap([
            "chars",
            "beast",
            "sounds",
            "scenes",
            "pages"
        ]);
    }
    
    static #loadMap(map) {
        const loadedMap = map.reduce((obj, key) => {
            obj[key] = this.#loadRoot(path.join("local", key));
            return obj;
        }, {});
        Object.assign(this, loadedMap);
    }
    
    static gather(pageTitle) {
        const page = this.fl.html(pageTitle);
        const replicas = this.dialogues[`${pageTitle}:${this.save.stage}`]
        if (page.code === 200) {
            const data = {
                save: this.save,
                replicas: JSON.stringify(replicas),
                icons: this.icons,
            }
            Object.assign(data, this.common);
            const charRegEx = /(?<=id=").*?(?="\s+class="character")/g;
            const chars = [...page.data.match(charRegEx)]?.reduce((chars, charName) => {
                chars[charName] = this.chars[charName];
                return chars;
            }, {});
            const sprites = chars.reduce((sprites, char) => {
                sprites[char] = this.sprites[char];
                return sprites;
            }, {});
            data.sprites = JSON.stringify(sprites);
        }
        return data;
    }
}

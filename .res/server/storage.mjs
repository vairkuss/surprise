/* Data Storage */

import path from "path";
import fs from "fs";


class NodeCollection {

    __NAMES = [];
    
    #parseNames(href) {
        const { name, dir } = path.parse(href);
        const extless = path.parse(name).name;
        return dir.split(path.sep).concat(extless)
            .filter(Boolean);
    }
    
    constructor(href, data) {
        if (href) this.add(href, data);
    }
    
    add(href, data) {
        const [name, ...rest] = this.#parseNames(href);
        this.__NAMES.push(name);
        if (!rest.length) {
            this[name] = data ?? href;
        } else if (this[name]) {
            this[name].add(path.join(...rest), data ?? href);
        } else {
            this[name] = new NodeCollection(...rest, data ?? href);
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
                const filePath = `${parentPath}/${ent.name}`;
                root.add(filePath);
            }
            return root;
        }, new NodeCollection());
        return root.get(dirPath);
    }
    
    static #loadIcons() {
        const iconsPath = path.join("local", "icons");
        const iconsRoot = this.#loadRoot(iconsPath);
        const types = Object.keys(iconsRoot);
        this.icons = types.reduce((icons, type) => {
            return type === "random"
                ? Object.values(icons[type]).map(this.fl.txt)
                : Object.keys(icons[type]).reduce((category, icon) => {
                    const iconPath = icons[type][icon];
                    category[icon] = this.fl.txt(iconPath);
                    return category;
                }, {});
        }, iconsRoot);
    }

    static load(loader) {
        this.fl = loader;
        this.#loadSave();
        this.#loadDialogues();
        this.#loadIcons();
        this.#loadMap({
            common: {
                imgs: "imgs",
                sounds: "sounds"
            },
            chars: "chars",
            beast: "beast"
        });
    }
    
    static #loadMap(map) {
        if (map instanceof String) {
            return this.#loadRoot(path.join("local", map));
        } else if (typeof map === "object") {
            const loaded = {}
            for (const key in map) {
                loaded[key] = this.#loadMap(map[key]);
            }
            return loaded;
        }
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

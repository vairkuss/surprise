/* Page Loader */

import PageBuilder from "./PF.mjs";
import PageController from "./PC.mjs";


class PageLoader {

    static #parseData(rawData) {
        data = JSON.parse(rawData);
        if (data && typeof data === "object") {   
            for (const key in data) {
                data[key] = this.#parseData(data[key]);
            }
        }
        return data;
    }
    
    static #loadIcons() {
        for (const name in window.data.icons.named) {
            const tree = new DOMParser().parseFromString(icons.named[name], "image/svg+xml");
            icons.named[name] = tree.querySelector(":root");
        }
        icons.random = window.data.icons.random.map(icon => {
            const tree = new DOMParser().parseFromString(icon, "image/svg+xml");
            return tree.querySelector(":root");
        });
    }

    static #loadRes(dir, func) {
        for (const name in dir) {
            if (dir[name] instanceof String) {
                func(dir[name], dir, name);
            } else if (dir[name] && typeof dir[name] === "object") {
                this.#loadRes(dir[name], func);
            }
        }
    }
    
    static async load() {
        if (window.data) return;

        
        const res = await fetch(`${location.origin}/post/data`, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: document.title
        });

        const rawData = await res.text();
        window.data = this.#parseData(rawData);
        
        this.#loadIcons();
        this.#loadRes(window.data.imgs, href => {
            new Image().src = href;
        });
        this.#loadRes(window.data.sounds, (href, dir, name) => {
            fetch(`${location.origin}${href}`)
            .then(res => res.blob())
            .then(data => dir[name] = data);
        });

        window.pending?.forEach(module => module.init());
        PageBuilder.init();
        PageController.init();
    }
}


PageLoader.load();

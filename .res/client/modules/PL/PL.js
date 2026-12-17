/* Page Loader */

import PageInitialiser from "./PF.mjs";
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
    
    static #preloadIcons() {
        for (const name in window.data.icons.named) {
            const tree = new DOMParser().parseFromString(icons.named[name], "image/svg+xml");
            icons.named[name] = tree.querySelector(":root");
        }
        icons.random = window.data.icons.random.map(icon => {
            const tree = new DOMParser().parseFromString(icon, "image/svg+xml");
            return tree.querySelector(":root");
        });
    }

    static #preloadImgs(imgs) {
        for (const key in JSON.parse(imgs)) {
            if (imgs[key] instanceof String) {
                new Image().src = imgs[key];
            } else if (imgs[key] && typeof imgs[key] === "object") {
                this.#preloadImgs(imgs[key]);
            }
        }
    }
    
    static async load() {
        if (window.data) return;

        window.data = {}
        const res = await fetch(`${location.origin}/post/data`, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: document.title
        });
        const rawData = await res.text();
        Object.assign(window.data, this.#parseData(rawData));
        window.data.replicas ??= {}
        
        this.#preloadIcons();
        this.#preloadImgs(window.data.imgss);

        PageInitialiser.init();
        PageController.init();
        window.pending?.forEach(module => module.init());
    }
}


PageLoader.load();

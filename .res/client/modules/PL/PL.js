/* Page Loader */

import PageInitialiser from "./PF.mjs";
import PageController from "./PC.mjs";


class PageLoader {

    static #parseData(rawData) {
        data = JSON.parse(rawData);
        for (const key in data) {
            data[key] = this.#parseData(data[key]);
        }
        return data;
    }
    
    static #processIcons(icons) {
        for (const name in icons.named) {
            const tree = new DOMParser().parseFromString(icons.named[name], "image/svg+xml");
            icons.named[name] = tree.querySelector(":root");
        }
        icons.random = icons.random.map(icon => {
            const tree = new DOMParser().parseFromString(icon, "image/svg+xml");
            return tree.querySelector(":root");
        });
    }

    static #preloadImgs() {
        for (const key in JSON.parse(data.imgs)) {
            if (typeof imgs[key] === "string") {
                const preload = document.getElementById("preload");
                const img = preload.appendChild(new Image());
                img.src = imgs[key];
            } else if (typeof imgs[key] === "object") {
                this.#preloadImgs(imgs[key]);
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
        
        this.#processIcons(data.icons);
        this.#preloadImgs(data.sprites);
        PageInitialiser.init();
        window.data.replicas ??= {};
        PageController.init();
        window.pending?.forEach(module => module.init());
    }
}


PageLoader.load();

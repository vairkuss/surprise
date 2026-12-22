import PageBuilder from "./PF.mjs";
import PageController from "./PC.mjs";


class PageLoader {

    static #parseData(rawData) {
        const data = JSON.parse(rawData);
        if (data && typeof data === "object") {   
            for (const key in data) {
                data[key] = this.#parseData(data[key]);
            }
        }
        return data;
    }
    
    static #loadIcons() {
        const { icons } = window.data;
        console.log(icons)
        icons.named.__NAMES.forEach(name => {
            const tree = new DOMParser().parseFromString(icons.named[name], "image/svg+xml");
            icons.named[name] = tree.querySelector(":root");
        })
        icons.random.forEach((icon, i) => {
            const tree = new DOMParser().parseFromString(icon, "image/svg+xml");
            icons.random[i] = tree.querySelector(":root");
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
        console.log(rawData)
        window.data = JSON.parse(rawData);
        // window.data = this.#parseData(rawData);
        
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

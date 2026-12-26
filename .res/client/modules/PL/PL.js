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
        const { named, random } = window.meta.icons;
        for (const name in named) {
            const tree = new DOMParser().parseFromString(named[name], "image/svg+xml");
            named[name] = tree.querySelector(":root");
        }
        random.forEach((name, i) => {
            const tree = new DOMParser().parseFromString(random[name], "image/svg+xml");
            random[i] = tree.querySelector(":root");
        });
        window.meta.icons.random = random;
    }

    static async #loadRes(dir, func) {
        for (const name in dir) {
            if (dir[name] instanceof String) {
                const data = await fetch(`${location.origin}${dir[name]}`);
                func(data, dir, name);
            } else if (dir[name] && typeof dir[name] === "object") {
                this.#loadRes(dir[name], func);
            }
        }
    }
    
    static async load() {
        if (window.meta) return;
        
        const res = await fetch(`${location.origin}/post/meta`, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: document.title
        });
        const rawData = await res.text();
        window.meta = JSON.parse(rawData);
        
        this.#loadIcons()
        
        await Promise.all([
            this.#loadRes(window.meta.imgs, href => {
                new Image().src = href;
            })
        ])
        this.#loadRes(window.meta.sounds, (href, dir, name) => {
            fetch(`${location.origin}${href}`)
            .then(res => res.blob())
            .then(data => dir[name] = data);
        });

        const promises = window.pending?.map(module => module.init());
        await Promise.all(promises);
        PageBuilder.init();
        PageController.init();
    }
}


PageLoader.load();

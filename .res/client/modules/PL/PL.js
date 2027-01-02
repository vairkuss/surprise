import PageBuilder from "./PF.mjs";
import PageController from "./PC.mjs";


class PageLoader {
    
    static #parseIcons() {
        const { named, random } = window.res.icons;
        for (const name in named) {
            const tree = new DOMParser().parseFromString(named[name], "image/svg+xml");
            named[name] = tree.querySelector(":root");
        }
        random.forEach((icon, i) => {
            const tree = new DOMParser().parseFromString(icon, "image/svg+xml");
            random[i] = tree.querySelector(":root");
        });
        window.res.icons.random = random;
    }

    static async #cacheRes(dirName, func) {
        const dir = window.res[dirName];
        for (const name in dir) {
            if (dir[name] instanceof String) {
                const data = await fetch(`${location.origin}${dir[name]}`);
                func(data, dir, name);
            } else if (dir[name] && typeof dir[name] === "object") {
                await this.#cacheRes(dir[name], func);
            }
        }
    }
    
    static async load() {
        if (window.res) return;
        window.res = await fetch(`${location.origin}/post/get-res`, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body: document.title
        }).then(res => res.json());

        this.#parseIcons();
        
        await Promise.all([
            this.#cacheRes("imgs", href => {
                new Image().src = href;
            })
        ])

        PageController.init();
        const promises = window.pending?.map(module => module.init());
        await Promise.all(promises);
        PageBuilder.init();
    }
}


PageLoader.load();

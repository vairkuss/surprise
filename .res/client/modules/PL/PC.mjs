/* Page Controller */


export default class PageController {
    
    static #lastClick = 0;
    static #dtl = 300; //double tap latency

    static #postSave() {
        fetch(`${location.origin}/post/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(window.data.save)
        });
    }
    
    static #setGlobals() {
        window.html = document.documentElement;
        window.body = document.body;
        window.root = document.querySelector("#content");
        window.call = eName => {
            dispatchEvent(new Event(eName));
        };
        window.send = (eName, detail) => {
            dispatchEvent(new CustomEvent(eName, { detail }));
        }
        window.transition = ([x, y], url) => {
            root.style.translate = `calc(${x} * -100vw) calc(${y} * 100vh)`;
            root.style.filter = "opacity(0)";
            cover.removeAttribute("style");
            sessionStorage.setItem("transition", JSON.stringify([x, y]));
            this.#postSave();
            setTimeout(() => {
                location.replace(url ?? location.toString());
            }, .6 * 1000);
        }
    }

    static styleChangePreventer = new MutationObserver(mutations => {
        for (const mutation of mutations) {
            if (["style", "class"].includes(mutation.attributeName)) {
                mutation.target.setAttribute(mutation.attributeName, mutation.oldValue);
            }
        }
    });

    static #setObservers() {
        this.styleChangePreventer.observe(document, { attributes: true });
    }
    
    static #setListeners() {
        body.addEventListener("click", e => {
            const now = Date.now();
            const clickInterval = now - this.#lastClick;
            const doubleTap = clickInterval < this.#dtl;
            if (doubleTap) e.preventDefault();
            this.#lastClick = now;
        });
        addEventListener("pcChangeClass", e => {
            const { el, action, args } = e.detail;
            this.styleChangePreventer.disconnect();
            el.classList[action](...args);
            this.#setObservers();            
        });
        addEventListener("pcChangeStyle", e => {
            const { el, pairs } = e.detail;
            this.styleChangePreventer.disconnect();
            for (const [prop, value] of pairs) {
                el.style.setProperty(prop, value);
            }
            this.#setObservers();            
        });
    }
    
    static #appear() {
        const item = sessionStorage.getItem("transition");
        if (item != null) {
            const [x, y] = JSON.parse(item);
            root.style.transition = "none";
            void root.offsetWidth;
            root.style.filter = "opacity(0)";
            root.style.translate = `calc(${x} * 100vw) calc(${y} * -100vh)`;
            void root.offsetWidth;
            root.style.transition = '';
            root.style.filter = '';
            root.style.translate = '';
        }
        sessionStorage.removeItem("transition");
        body.removeAttribute("style");
        cover.style.height = 0;
    }
    
    static #setColor() {
        const mColor = localStorage.getItem("mColor");
        if (mColor != null) {
            html.style.setProperty("--m-color", mColor);
        }
    }
    
    static init() {
        this.#setGlobals();
        this.#setListeners();
        this.#setObservers();
        this.#setColor();
        this.#appear();
    }
}

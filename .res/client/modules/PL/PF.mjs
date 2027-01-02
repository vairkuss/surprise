import { SVG } from "./VE.mjs";


export default class PageBuilder {
    
    static #loadSVG() {
        document.querySelectorAll(".load-svg").forEach(icon => { 
            icon.classList.remove("load-svg");
            const text = icon.firstChild;
            const name = text?.nodeValue;
            const donor = window.res.icons.named[name];
            if (donor) {
                text.remove();
                new SVG([], {
                    parent: icon,
                    parse: donor,
                    fill: "url(#text-grad)"
                });
            }
        });
    }
    
    static #startAdjusting() {
        window.addEventListener("resize", () => {
            document.querySelectorAll(".mid").forEach(el => {
                el.style.setProperty("--rx", `${el.offsetWidth / 2}px`);
                el.style.setProperty("--ry", `${el.offsetHeight / 2}px`);
            });
            
            const bodyRect = document.body.getBoundingClientRect();
            const { width, height } = bodyRect;
            const canvas = document.querySelector("#particles");
            canvas.setAttribute("width", width);
            canvas.setAttribute("height", height);
        });
        dispatchEvent(new Event("resize"));
    }
    
    static #assignOnclick() {
        document.querySelectorAll("*[onclick]").forEach(target => {
            const func = target.getAttribute("onclick");
            window.assignOnclick(target, func);
            target.removeAttribute("onclick");
        });
        window.body.addEventListener("pointerup", () => {
            const timeout = sessionStorage.getItem("btnTimeout");
            clearTimeout(timeout);
        });
    }
    
    static init() {
        window.assignOnclick = (targetEl, func, once) => {
            function processStateChange() {
                if (targetEl.matches(".masked")) {
                    targetEl.classList.remove("masked");
                    targetEl.style.transform = "scale(1.2)";
                    targetEl.addEventListener("pointerup", () => {
                        targetEl.removeAttribute("style");
                    }, { once: true });
                    if (once) {
                        window.assignOnclick(targetEl, func, once);
                    }
                } else {
                    const timeout = setTimeout(() => {
                        if (typeof func === "function") {
                            func();
                        } else if (typeof func === "string") {
                            eval(func);
                        }
                    }, 200);
                    sessionStorage.setItem("btnTimeout", `${timeout}`);
                }
            }
            const signature = ["pointerdown", processStateChange, { once }];
            targetEl.addEventListener(...signature);
            return signature;
        }

        this.#loadSVG();
        this.#startAdjusting();
        this.#assignOnclick();

        window.body.removeAttribute("style");
    }
}

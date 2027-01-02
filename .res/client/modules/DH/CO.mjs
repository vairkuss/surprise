import SpeechWriter from "./SW.mjs";


export default class CharObj {
    
    static chars = [];
    static hide() {
        this.chars.forEach(char => char.hide());
    }
    static idle() {
        this.chars.forEach(char => char.idle());
    }
    static find(name) {
        return this.chars.find(char => char.name === name);
    }
    
    constructor(el) {
        CharObj.chars.push(this);
        this.el = el;
        this.name = el.id;
        this.res = window.res.chars[el.id];
        this.body = el.querySelector(".sprite");
        this.anchor = el.querySelector(".anchor");
        this.writer = new SpeechWriter(this);
        this.idle();
    }
    
    get src() {
        const property = this.el.style.getPropertyValue("--sprite");
        return property.match(/(?<=\/).*(?=\))/)[0];
    }
    set src(src) {
        this.el.style.setProperty("--sprite", `url(/${src})`);
    }
    
    get pose() {
        const pose = this.src.match(/[^/]+?(?=[01]?(\.[^.]*)?$)/)?.at(0);
        if (pose !== "defs") return pose;
    }
    set pose(pose) {
        if (typeof pose === "string") {
            const digit = this.talking ?? 0;
            const src = this.res.talk[pose + digit];
            if (src != null) this.src = src;
        }
    }
    
    get talking() {
        return this.src.match(/[01](?=(.[^.]*)?$)/)?.at(0);
    }
    set talking(talking) {
        this.src = this.src.replace(/[01](?=(.[^.]*)?$)/, () => +talking);
        this.pose = this.pose;
    }
    
    #randomFrom(collection) {
        const values = Object.values(collection);
        const randomIndex = Math.trunc(values.length * Math.random());
        return values[randomIndex];
    }
    
    idle() {
        this.src = this.#randomFrom(this.res.idle);
    }
    hover() {
        this.src = this.#randomFrom(this.res.hover);
    }
    
    say(text, pose) {
        this.pose = pose;
        this.writer.writeReplica(text);
    }
    
    jump() {
        this.body.style.bottom = "calc(3 * var(--sub-axis))";
        setTimeout(() => {
            this.body.style.removeProperty("bottom");
        }, 0.2 * 1000);
    }
    
    hide(hideDir) {
        if (this.hideDir) {
            this.el.style.removeProperty(hideDir ?? this.hideDir);
            this.hideDir = false;
            this.unhideTimeout = setTimeout(() => {
                this.el.classList.remove("hidden");
            }, 0.8 * 1000);
        } else {
            clearTimeout(this.unhideTimeout);
            this.el.classList.add("hidden");

            const rect = this.el.getBoundingClientRect();
            if (!hideDir) {
                const rightOffset = body.offsetWidth - rect.right;
                const leftLower = rect.left < rightOffset;
                hideDir = leftLower ? "left" : "right";
            }
            const onX = ["left", "right"].includes(hideDir);
            const subtract = ["bottom", "right"].includes(hideDir);
            const offsetAxis = onX ? "offsetWidth" : "offsetHeight";
            const offset = body[offsetAxis] * subtract - rect[hideDir];

            void this.el.offsetWidth;
            const dimension = onX ? "width" : "height";
            this.el.style[hideDir] = `-${offset + rect[dimension]}px`;
            this.hideDir = hideDir;
        }
    }
    
    pat() {
        console.info(`you've patted ${this.name}`);
        // start animation tailwagging on ::before
        // await pointerdown
        // moving pointer left and right changes curFrame cursor untill pointerup
        // end animation or phrase
    }
}

window.hide = () => CharObj.hide()

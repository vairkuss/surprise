/* Speech Writer */

import SB from "./SB.mjs";
import CO from "./CO.mjs";


class AP { // Action Plotter

    constructor(detail) {
        this.text = detail.text;
        this.plots = [];
    }
    
    plot(trigger, func) {
        const expr = new RegExp(String.raw`(?<!\\)${trigger}(.*?)(?:${trigger}|$)`);
        this.plots.push({ trigger, expr, func });
    }
    
    checkPlotted(discovered) {
        this.plots.forEach(({ trigger, expr, func }) => {
            if (discovered.endsWith(trigger)) {
                const content = this.text.match(expr)[1];
                this.__next = (discovered + content).length + 1;
                func(content, this.__next);
                this.text = this.text.replace(expr, () => `.${content}.`);
                return true;
            }
        });
    }

    get next() {
        const next = this.__next;
        this.__next = null;
        return next;
    }
}


class TO { // Tag Object

    get some() {
        Object.values(this).every(Boolean)
        for (const key in this) {
            if (typeof this[key] != "boolean") {
                return true;
            }
        }
        return false;
    }
}


class PV { // Protructed Values
    
    add(tag, key, value) {
        if (!this[tag]) this[tag] = new TO();
        this[tag][key] = value;
        console.log(this)
    }
}


class TS { // Trigger Storage
    
    __KEYS = [];
        
    add(tag, trigger, key) {
        const term = (last, discovered) => {
            return trigger.constructor.name === "RegExp"
                ? discovered.match(trigger) != null
                : typeof trigger === "function"
                ? trigger(this, last, discovered)
                : trigger.includes(last);
        }
        this[key] = { tag, term };
        this.__KEYS.push(key);
    }
    
    protruct(last, discovered) {
        return this.__KEYS.reduce((pv, key) => {
            const { tag, term } = this[key];
            const value = term(last, discovered);
            pv.add(tag, key, value);
            return pv;
        }, new PV());
    }
}


class TR { // Trigger Reactor
    
    constructor(storage) {
        storage.__KEYS.forEach(key => {
            const tag = storage[key].tag;
            const reaction = {};
            reaction[key] = func => {
                if (func) this[tag][key] = func;
            };
            this[tag] = Object.assign(this[tag] ?? {}, reaction);
        });
    }

    apply(pv) {
        for (const tag in this) {
            for (const key in this[tag]) {
                if (this[tag][key].length) continue;
                if (pv[tag][key]) {
                    this[tag][key]();
                }
            }
        }
    }
}


export default class SW { // Speech Writer
    
    constructor(sb) { this.sb = sb }
    
    #plotActions() {
        this.ap = new AP(this.detail);
        this.ap.plot('©', pose => {
            this.sb.char.pose = pose;
        });
        this.ap.plot('¥', (csv, next) => {
            const [name, pose] = csv.split(':');
            const char = CO.find(name);
            this.sb.char.talking = false;
            const text = this.detail.text.slice(next);
            char.say(text, pose, this.detail.replica);
            for (let i = next; i < this.detail.text.length; i++) {
                const callCancel = `swCancel${i}:${this.detail.replica}`;
                signal.dispatchEvent(new Event(callCancel));
            }
            SB.getByChar(char).writer.callbacks = this.callbacks;
            this.callbacks = [];
            this.detail = null;
        });
    }
    
    #storeTriggers() {
        const source = this.ap.plots.slice(1).reduce((source, plot) => {
            return `${source}|${plot.expr.source}`;
        }, this.ap.plots[0].expr.source);
        const plotted = new RegExp(`(?:${source})`);
        this.ts = new TS();
        this.ts.add("skip", plotted, "plot")
        this.ts.add("skip", /[\s:]$/, "space");
        this.ts.add("skip", /°.$/, "pokeout");
        this.ts.add("skip", '\\', "escape");
        this.ts.add("skip", '¢', "glitch");
        this.ts.add("skip", 'π', "shake");
        this.ts.add("skip", '∆', "jump");
        this.ts.add("time", "§~", "pause");
        this.ts.add("time", "•!?-.,);3", "stutter");
        this.ts.add("misc", '®', "interrupt");
        this.ts.add("misc", '✓', "hit");
    }
        
    #assignFuncs() {
        this.tr = new TR(this.ts);
        this.tr.skip.jump(() => this.sb.jump());
        this.tr.skip.glitch(() => {
            const charGlitch = this.sb.char.el.matches(".glitch");
            this.sb.char.el.classList.toggle("glitch", !charGlitch);
        });
        this.tr.skip.shake(() => {
            const bubbleShake = this.sb.body.matches(".shake");
            this.sb.body.classList.toggle("shake", !bubbleShake);
        });
        this.tr.time.pause(() => {
            this.sb.char.talking = false;
            this.paused = true;
            const cooldown = 12 / this.frequency;
            setTimeout(() => this.paused = false, cooldown * 1000);
        });
        this.tr.misc.hit(() => this.sb.hit());
        this.tr.misc.interrupt(() => {
            this.sb.char.pose = "shocked";
            this.tr.pause();
            this.sb.remove();
            this.#callNext(this.detail.text.length);
        });
    }
    
    #boost(signature) {
        if (this.paused) return;
        this.frequency *= 2;
        body.removeEventListener("click", signature, true);
    }

    async #processChunks(chunks, processed=[]) {
        if(!chunks.length) return;
        const chunk = chunks.shift();
        this.ap.checkPlotted(chunk);
        if (!this.ap.next) {
            const last = processed.at(-1);
            let wait = 1 / this.frequency;
            const escaped = processed.at(-1).endsWith('\\');
            const meta = "\\¥©®✓•§°¢π∆".includes(last);
            if (!escaped && meta) {
                const pv = this.ts.protruct(last);
                this.tr.apply(pv);
                const skip = pv.skip.some;
                const { stutter, pause } = pv.time;
                wait *= !skip * ((stutter * 4) + (pause * 8));
            } else {
                this.sb.text += last;
            }
        }
        
        return new Promise(res => {
            setTimeout(() => {
                res(this.#processChunks(chunks, processed.concat(chunk)));
            }, wait * 1000);
        });
    }
    
    writeReplica(text) {
        this.sb.text = '';
        this.sb.lifes = 2;
        this.frequency = 20;
        this.callbacks = [];
        this.writing = true;

        this.#plotActions();
        this.#storeTriggers();
        this.#assignFuncs();
        
        const boost = () => this.#boost(boost);
        body.addEventListener("click", boost, true);
        
        const chunks = text.match(/(?<=^|[^\\]?√).*(?=√|$)/g)
            .slice(1, -2)
            .flatMap((x, i) => i % 2 ? x : x.split(''))
            .filter(Boolean);

        this.#processChunks(chunks);

        Promise.all(processes).then(() => {
            this.sb.className = "sb-body";
            this.sb.char.talking = false;
            this.writing = false;
            this.callbacks.forEach(func => func());
        });
    }

    onWriteEnd(func) {
        if (this.writing) {
            this.callbacks.push(func);
        } else {
            func();
        }
    }
}

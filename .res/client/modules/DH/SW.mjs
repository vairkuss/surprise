/* Speech Writer */

import SpeechBubble from "./SB.mjs";
import CharacterObject from "./CO.mjs";


class PlotReactor {

    constructor() {
        this.plots = {};
        this.triggers = [];
    }

    add(trigger, func) {
        this.plots[trigger] = { func, queue: [] };
        this.triggers.push(trigger);
    }
 
    extractPlots(text) {
        this.triggers.forEach(trigger => {
            const expr = new RegExp(String.raw`(?<!\\)${trigger}(.*?)(?=${trigger}|$)`);
            text = text.replace(expr, (_, content) => {
                this.plots[trigger].queue.push(content);
            });
        });
        return text;
    }
    
    checkPlotted(chunk) {
        this.triggers.forEach(trigger => {
            const { func, queue } = this.plots[trigger];
            if (chunk === trigger) {
                func(queue.shift());
                return true;
            }
        });
    }
}


class TagObject {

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


class ProtructedValues {
    
    add(tag, key, value) {
        if (!this[tag]) {
            this[tag] = new TagObject();
        }
        this[tag][key] = value;
        console.log(this)
    }
}


class TriggerStorage {
    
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
    
    protruct(chunk) {
        return this.__KEYS.reduce((pv, key) => {
            const { tag, term } = this[key];
            const value = term(chunk);
            pv.add(tag, key, value);
            return pv;
        }, new ProtructedValues());
    }
}


class TriggerReactor {
    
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


export default class SpeechWriter {
    
    constructor(sb) {
        this.sb = sb;
        
        this.#plotActions();
        this.#storeTriggers();
        this.#assignFuncs();
    }
    
    #plotActions() {
        this.pr = new PlotReactor(this.writing);
        this.pr.add('√', text => {
            this.sb.text += text;
        });
        this.pr.add('©', pose => {
            this.sb.char.pose = pose;
        });
        this.pr.add('¥', csv => {
            const [name, pose] = csv.split(':');
            const char = CharacterObject.find(name);
            this.sb.char.talking = false;

            const text = this.replica.slice(next);
            char.say(text, pose);
            
            const follower = SpeechBubble.getByChar(char);
            follower.writer.callbacks = this.callbacks;
            this.callbacks = [];
            this.text.clear;
        });
    }
    
    #storeTriggers() {
        this.ts = new TriggerStorage();
        this.ts.add("skip", /[\s:]$/, "space");
        this.ts.add("skip", /°.$/, "pokeout");
        this.ts.add("skip", '\\', "escape");
        this.ts.add("skip", '¢', "glitch");
        this.ts.add("skip", 'π', "shake");
        this.ts.add("skip", '∆', "jump");
        this.ts.add("skip", '®', "hit");
        this.ts.add("time", "§~", "pause");
        this.ts.add("time", "•!?-.,);3", "stutter");
    }
        
    #assignFuncs() {
        this.tr = new TriggerReactor(this.ts);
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
    }
    
    #boost(signature) {
        if (this.paused) return;
        this.frequency *= 2;
        body.removeEventListener("click", signature, true);
    }
    
    writeReplica(replica) {
        this.sb.text = '';
        this.sb.lifes = 2;
        this.frequency = 20;
        this.callbacks = [];
        this.writing = replica;
        
        const boost = () => this.#boost(boost);
        body.addEventListener("click", boost, true);
        
        const chunks = this.pr.extractPlots(replica);
        const processes = this.#processNext(chunks);

        Promise.all(processes).then(() => {
            this.sb.className = "sb-body";
            this.sb.char.talking = false;
            this.writing = false;
            this.callbacks.forEach(func => func());
        });
    }

    #processNext(processed=[], promises=[], wait=0) {
        const chunk = this.chunks.shift();
    
        let chunkDur = 1 / this.frequency;
        
        const meta = "\\¥©®✓•§°¢π∆".includes(chunk);
        const plot = this.pr.checkPlotted(chunk);
        const escaped = processed[0] === '\\';
        if (meta && !plot && !escaped) {
            const pv = this.ts.protruct(chunk);
            this.tr.apply(pv);
            const skip = pv.skip.some;
            const { stutter, pause } = pv.time;
            chunkDur *= !skip * ((stutter * 4) + (pause * 8));
        } else {
            this.sb.text += chunk;
        }
        
        wait += chunkDur * 1000;
        if (this.chunks.length) {
            const promise = new Promise(res => {
                setTimeout(() => {
                    res();
                }, wait);
            });
            promises.push(promise);
            this.#processNext(processed, promises, wait)
        }
    }

    onWriteEnd(func) {
        if (this.writing) {
            this.callbacks.push(func);
        } else {
            func();
        }
    }
}

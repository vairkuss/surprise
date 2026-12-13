/* Speech Writer */

import SpeechBubble from "./SB.mjs";
import CharacterObject from "./CO.mjs";


class TagStorage {

    constructor() {
        this.tags = [];
        this.entries = {}
    }

    add(tag, value) {
        this.entries[tag] = value;
        this.tags.push(tag);
    }

    static from(obj) {
        return Object.keys(obj).reduce((ts, key) => {
            ts.add(key, obj[key]);
        }, new this.prototype.constructor());
    }
}


class TriggerStorage extends TagStorage {
        
    add(tag, trigger) {
        const term = trigger instanceof RegExp
            ? processed => processed.match(trigger)
            : processed => trigger.includes(processed[0]);
        super.add(tag, func => {
            if (typeof func !== "function") return term(func);
            this.entries[tag] = processed => {
                const fire = term(processed);
                if (fire) func();
                return fire;
            }
        });
    }
    
    process(discovered) {
        return this.tags.any(tag => {
            return this.entries[tag](discovered);
        });
    }
}


class PlotStorage extends TagStorage {

    add(trigger, func) {
        super.add(trigger, { func, queue: [] });
    }
 
    extractPlots(text) {
        this.tags.forEach(trigger => {
            const expr = new RegExp(String.raw`(?<=(?<!\\)${trigger})(.*?)${trigger}?`);
            text = text.replace(expr, (_, content) => {
                this.entries[trigger].queue.push(content);
            });
        });
        return text;
    }
    
    checkPlotted(chunk) {
        this.tags.forEach(trigger => {
            const { func, queue } = this.entries[trigger];
            if (chunk === trigger) {
                func(queue.shift());
                return true;
            }
        });
    }
}


export default class SpeechWriter {
    
    static frequency = 20;
    
    constructor(sb) {
        this.sb = sb;
        this.#plotActions();
        this.#storeTriggers();
        this.#assignFuncs();
    }
    
    #plotActions() {
        this.plots = new PlotStorage(this.writing);
        this.plots.add('√', text => {
            this.sb.text += text;
        });
        this.plots.add('©', pose => {
            this.sb.char.pose = pose;
        });
        this.plots.add('¥', csv => {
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
        this.triggers = new TagStorage.from({
            skip: TriggerStorage.from({
                space: /^[\s:]/,
                pokeout: /^.°/,
                escape: '\\',
                glitch: '¢',
                shake: 'π',
                jump: '∆',
                hit: '®'
            }),
            time: TriggerStorage.from({
                stutter: "•!?-.,);3",
                pause: "§~"
            })
        });
    }
        
    #assignFuncs() {
        const { skip, time } = this.triggers
        skip.hit(() => this.sb.hit());
        skip.jump(() => this.sb.jump());
        skip.glitch(() => {
            const charGlitch = this.sb.char.el.matches(".glitch");
            this.sb.char.el.classList.toggle("glitch", !charGlitch);
        });
        skip.shake(() => {
            const bubbleShake = this.sb.body.matches(".shake");
            this.sb.body.classList.toggle("shake", !bubbleShake);
        });
        time.pause(() => {
            this.sb.char.talking = false;
            this.paused = true;
            const cooldown = 12 / this.frequency;
            setTimeout(() => this.paused = false, cooldown * 1000);
        });
    }
    
    #boost(signature) {
        if (this.paused) return;
        const detail = this.startTime - Date.now();
        this.startTime += detail;
        const boost = new CustomEvent("swBoost", detail);
        this.sb.dispatchEvent(boost);
        body.removeEventListener("click", signature, true);
    }
    
    writeReplica(replica) {
        this.sb.text = '';
        this.sb.lifes = 2;
        this.callbacks = [];
        this.writing = replica;
        
        this.startTime = Date.now();
        const boost = () => this.#boost(boost);
        body.addEventListener("click", boost, true);
        
        this.processed = '';
        this.chunks = this.plots.extractPlots(replica);
        const processes = this.#processNext(chunks);

        Promise.all(processes).then(() => {
            this.sb.className = "sb-body";
            this.sb.char.talking = false;
            this.writing = false;
            this.callbacks.forEach(func => func());
        });
    }

    #processNext(promises=[], wait=0) {
        if (!this.chunks.length) return;
        this.processed = this.chunks.shift() + this.processed;
    
        let chunkDur = 1 / SW.frequency;
        
        const plotted = this.plots.checkPlotted(chunk);
        const meta = "¥©\\®•§°¢π∆".includes(chunk);
        const escaped = this.processed[1] === '\\';
        if (!plotted) {
            if (meta && !escaped) {
                const protructed = this.skipTS.process(chunk);
                apply(protructed);
                const skip = protructed.skip.some;
                const { stutter, pause } = protructed.time;
                chunkDur *= !skip * ((stutter * 4) + (pause * 8));
            } else {
                this.sb.text += chunk;
            }
        }
        
        wait += chunkDur;
        const promise = new Promise(res => {
            const timeout = setTimeout(res, wait);

            this.sb.addEventListener("swBoost", e => {
                clearTimeout(timeout);
                wait = (wait - e.detail / 1000) / 2;
                setTimeout(res, wait * 1000);
            });
        });
        promises.push(promise);

        this.#processNext(chunk + processed, promises, wait);
    }

    onWriteEnd(func) {
        if (this.writing) {
            this.callbacks.push(func);
        } else {
            func();
        }
    }
}

/* Speech Writer */

import SpeechBubble from "./SB.mjs";
import CharacterObject from "./CO.mjs";


class TagStorage {

    constructor() {
        this.__TAGS = [];
    }

    add(tag, value) {
        this[tag] = value;
        this.__TAGS.push(tag);
    }

    static from(obj) {
        return Object.keys(obj).reduce((ts, key) => {
            ts.add(key, obj[key]);
            return ts;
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
            this[tag] = processed => {
                const fire = term(processed);
                if (fire) func();
                return fire;
            }
        });
    }

    process(discovered) {
        return this.__TAGS.reduce((obj, tag) => {
            obj[tag] = this[tag](discovered);
        }, {});
    }
}


class PlotStorage extends TagStorage {

    add(trigger, func) {
        super.add(trigger, { func, queue: [] });
    }
 
    extractPlots(text) {
        this.__TAGS.forEach(trigger => {
            const expr = new RegExp(String.raw`(?<=(?<!\\)${trigger})(.*?)${trigger}?`);
            text = text.replace(expr, (_, content) => {
                this[trigger].queue.push(content);
            });
        });
        return text;
    }
    
    checkPlotted(chunk) {
        this.__TAGS.forEach(trigger => {
            const { func, queue } = this[trigger];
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

        console.debug("plots", this.plots);
    }
    
    #storeTriggers() {
        this.triggers = TagStorage.from({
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
        console.debug("triggers", JSON.parse(JSON.stringify(this.triggers)));
    }
    
    #assignFuncs() {
        const { skip, time } = this.triggers;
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
        console.debug("triggers", JSON.parse(JSON.stringify(this.triggers)));
    }
    
    #boost(signature) {
        if (this.paused) return;
        const detail = this.startTime - Date.now();
        this.startTime += detail;
        const boost = new CustomEvent("swBoost", { detail });
        this.sb.body.dispatchEvent(boost);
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
        
        this.chunks = this.plots.extractPlots(replica).split();
        const processes = this.#processNext();

        Promise.all(processes).then(() => {
            this.sb.className = "sb-body";
            this.sb.char.talking = false;
            this.writing = false;
            this.callbacks.forEach(func => func());
        });
    }

    #processNext(processed='', promises=[], wait=0) {
        if (!this.chunks.length) return promises;
        const chunk = this.chunks.shift();
    
        let chunkDur = 1 / SpeechWriter.frequency;
        
        const plotted = this.plots.checkPlotted(chunk);
        const escaped = processed[0] === '\\';
        const meta = "¥©\\®•§°¢π∆".includes(chunk);

        if (!plotted) {
            if (!escaped && meta) {
                this.triggers.skip;
                const processedSkip = this.triggers.skip.process(chunk);
                const skip = Object.values(processedSkip).any(Boolean);
                const { stutter, pause } = this.triggers.time.process(chunk);
                chunkDur *= !skip * ((stutter * 4) + (pause * 8));
            } else {
                this.sb.text += chunk;
            }
        }
        
        wait += chunkDur;
        const promise = new Promise(res => {
            let timeout = setTimeout(res, wait);

            this.sb.body.addEventListener("swBoost", e => {
                clearTimeout(timeout);
                wait = (wait - e.detail / 1000) / 2;
                timeout = setTimeout(res, wait * 1000);
            });
        });
        promises.push(promise);

        return this.#processNext(chunk + processed, promises, wait);
    }

    onWriteEnd(func) {
        if (this.writing) {
            this.callbacks.push(func);
        } else {
            func();
        }
    }
}

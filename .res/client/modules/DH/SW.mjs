import SpeechBubble from "./SB.mjs";


export default class SpeechWriter {
    
    static frequency = 20;
    static writers = [];
    static get active() {
        return this.writers.some(sw => sw.writing);
    }
    
    constructor(char) {
        const existing = this.constructor.writers.find(sw => sw.char === char);
        if (existing) return existing;
        this.char = char;
        this.sb = new SpeechBubble();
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
        if (this.writing) return;
        this.writing = true;
        this.callbacks = [];

        
        this.sb.text = '';
        this.sb.lifes = 2;
        
        this.startTime = Date.now();
        const boost = () => this.#boost(boost);
        body.addEventListener("click", boost, true);
        
        const actions = [];
        const chunks = replica.replaceAll(/§.*?(?=§|$)s/g, query => {
            this.actions.push(() => {
                query.split(',').forEach(csv => {
                    const [cmd, ...args] = csv.split(':');
                    this[cmd](...args);
                });
            });
        });
        const tokens = this.#processNext(chunks, actions);
        
        Promise.all(tokens).then(() => {
            this.sb.className = "sb-body";
            this.char.talking = false;
            this.writing = false;
            this.callbacks.forEach(func => func());
        });
    }

    #processNext(chunks, actions, promises=[], wait=0) {
        if (!chunks.length) return promises;
        const chunk = this.chunks.shift();
        
        const out = chunk !== '§';
        if (out) {
            const meta = [
                chunk !== ' ',                      // whitespace
                4 ** (",~\"':);3".includes(chunk)), // light punctuation
                8 ** (".!?-".includes(chunk)),      // hard punctuation
            ];
            const dur = this.pause || meta.reduce((acc, mul) => acc * mul);
            wait += dur / (this.speed * SpeechWriter.frequency);;
        } else {
            actions.shift()();
        }
            
        const promise = new Promise(res => {
            const end = () => {
                if (out) this.sb.text += chunk.replace('§', '');
                res();
            }
            let timeout = setTimeout(end, wait);
            
            this.sb.body.addEventListener("swBoost", e => {
                clearTimeout(timeout);
                wait = (wait - e.detail / 1000) / 2;
                timeout = setTimeout(end, wait * 1000);
            });
        });
            
        return this.#processNext(chunks, actions, promises.concat(promise), wait);
    }

    // TODO: $these,ones§

    onWriteEnd(func) {
        if (this.writing) {
            this.callbacks.push(func);
        } else {
            func();
        }
    }
}

import SpeechBubble from "./SB.mjs";


export default class SpeechWriter {
    
    static frequency = 20;
    static boostSpeedupMult = 2;
    static writers = [];
    static get active() {
        return this.writers.some(sw => sw.writing);
    }
    
    constructor(char) {
        const existing = this.constructor.writers.find(sw => sw.char === char);
        if (existing) return existing;
        this.char = char;
        this.char.jump();
        this.bubble = new SpeechBubble(char);
    }
    
    #boost(signature) {
        if (this.paused) return;
        const detail = this.startTime - Date.now();
        this.startTime += detail;
        const boost = new CustomEvent("swBoost", { detail });
        this.bubble.body.dispatchEvent(boost);
        body.removeEventListener("click", signature, true);
    }
    
    writeReplica(text) {
        if (this.writing) {
            return this.onWriteEnd(() => {
                this.writeReplica(text);
            });
        }
        this.writing = true;
        this.callbacks = [];

        this.bubble.text = '';
        this.bubble.lifes = 2;
        
        this.startTime = Date.now();
        const boost = () => this.#boost(boost);
        body.addEventListener("click", boost, true);
        
        const actions = [];
        const replica = text.replaceAll(/§.*?(?=§|$)s/g, query => {
            this.actions.push(() => {
                query.split(',').forEach(csv => {
                    const [cmd, ...args] = csv.split(':');
                    this[cmd](...args);
                });
            });
        });
        const chunks = replica.split('');
        const tokens = this.#processChunks(chunks, actions);
        
        Promise.all(tokens).then(() => {
            this.bubble.className = "sb-body";
            this.char.talking = false;
            this.writing = false;
            this.callbacks.forEach(func => func());
        });
    }
 
    async #activateBubble() {
        if (!this.bubble.active) await this.bubble.emerge();
    }

    #processChunks(chunks, actions, wait=0, promises=[]) {
        if (!chunks.length) return promises;
        const chunk = chunks.shift();
        
        if (chunk !== '§') {
            this.#activateBubble();
            const meta = [
                chunk !== ' ',                                  // whitespace
                4 ** (",~':)\"".includes(chunk)),               // punctuation
                8 ** (".!?-".includes(chunk || this.paused)),   // pause
            ];
            const chunkDuration =  meta.reduce((acc, mul) => acc * mul);
            wait += chunkDuration / (this.speed * SpeechWriter.frequency);
        } else {
            actions.shift()();
        }
            
        const promise = new Promise(res => {
            const boost = e => {
                clearTimeout(timeout);
                wait = (wait - e.detail / 1000) / SpeechWriter.boostSpeedupMult;
                timeout = setTimeout(end, wait * 1000);
            }
            const end = () => {
                this.bubble.text += chunk.replace('§', '');
                this.bubble.body.removeEventListener("swBoost", boost);
                res();
            }
            
            let timeout = setTimeout(end, wait * 1000);
            this.bubble.body.addEventListener("swBoost", boost);
        });
            
        return this.#processChunks(chunks, actions, wait, promises.concat(promise));
    }

    hide(hideDir) {
        this.char.hide(hideDir);
    }

    pose(pose) {
        this.char.pose = pose;
    }

    pause() {
        this.paused = setTimeout(() => {
            this.paused = null;
        }, 1.2 * 1000);
    }

    onWriteEnd(func) {
        if (this.writing) {
            this.callbacks.push(func);
        } else {
            func();
        }
    }
}

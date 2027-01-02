import CharObj from "./CO.mjs";
import SpeechBubble from "./SB.mjs";
import SpeechWriter from "./SW.mjs";
import ChoiceHandler from "./CH.mjs";


class DialogueHandler {
    
    static #script;
    static #chars;
    static #ids;
    static #history;
    static #excerpt;
    static #replica;
    static get silence() {
        return !(this.#excerpt || SpeechWriter.active.length);
    }
    
    static #updateHistory(char, value, relative) {
        const i = this.#ids[char.name];
        const now = relative * (this.#history[i] ?? 0) + value;
        this.#history[i] = Math.min(now, this.#script[i].length - 1);
        // TODO: вопросы к this.#history
    }

    static #startDialogue(char) {
        this.#excerpt = 0;
        this.#readDialogue(char);
    }
    
    static #readDialogue(char) {
        const freeze = ":not(.antifreeze) .btn:not(.frozen)";
        const frozen = document.querySelectorAll(freeze);
        frozen.forEach(btn => {
            btn.classList.add("frozen");
        });
        addEventListener("dhDialogueEnd", () => {
            SpeechBubble.remove();
            this.#updateHistory(char, 1, true);
            CharObj.idle();
            frozen.forEach(btn => {
                btn.classList.remove("frozen");
            });
        }, { once: 1 });
        const i = this.#ids[char.name];
        const target = this.#script[i];
        const current = this.#history[i] ?? 0;
        const dialogue = target[current];
        const excerpt = dialogue[this.#excerpt];
        addEventListener("chChosen", evt => {
            SpeechBubble.remove().then(() => {
                this.#processChoice(evt.detail, char);
            });
        }, { once: 1 });
        console.log({i, target, current, dialogue, excerpt})
        this.#readExcerpt(excerpt);
    }
    
    static #readExcerpt({ before, replicas, choice }) {
        this.#replica ??= 0;
        before?.forEach(({ id, pose }) => {
            CharObj.find(id).pose = pose;
        });
        replicas?.forEach(({ i, text, pose }, replica) => {
            addEventListener(`dhReplica${replica}`, () => {
                const charName = this.#chars[i];
                CharObj.find(charName).say(text, pose, replica);
            }, { once: 1 });
        });
        this.#onContinue(replicas.length, choice);
    }
    
    static #onContinue(end, choice) {
        if (!SpeechWriter.active.length) {
            SpeechBubble.hit();
            window.call(`dhReplica${this.#replica++}`);
        }
        console.log({end, choice, replica: this.#replica})
        if (this.#replica >= end) {
            console.log("choosing:", choice)
            const { writer } = SpeechWriter.active[-1] ?? {};
            if (writer) {
                writer.onWriteEnd(() => ChoiceHandler.setChoice(choice));
                // чето тут мутное мутится
            } else {
                ChoiceHandler.setChoice(choice);
            }
        } else {
            console.log("continue:", this.#replica)
            addEventListener("click", () => {
                this.#onContinue(end, choice);
            }, { capture: true, once: true });
        }
    }
    
    static #processChoice(chosen, char) {
        if (chosen instanceof Array) {
            this.#jumpToChosen(chosen, char);
        } else if (typeof chosen === "number" && chosen < 0) {
            char.pat();
            this.#excerpt = null;
        } else {
            this.#excerpt = chosen;
        }

        setTimeout(() => {
            if (this.#excerpt) {
                this.#readDialogue(char);
            } else {
                window.call("dhDialogueEnd");
            }
        }, 0.4 * 1000);
    }
    
    static #jumpToChosen(chosen, char) {
        const [csv, replicas] = chosen;
        this.#excerpt = replicas ?? 0;
        const [charName, excerpt] = csv.split(":");
        if (charName !== char.name) {
            this.#updateHistory(char.name, 1, true);
            char = CharObj.find(charName) ?? char;
        }
        this.#updateHistory(char, parseInt(excerpt), false);
    }
    
    static #loadBranch() {
        const { stage } = window.res.save;
        this.#script = window.res.dialogues.script;
        this.#chars = window.res.dialogues.chars
        this.#ids = this.#chars.reduce((obj, charName, i) => {
            return Object.assign(obj, { [charName]: i }); 
        }, {});
        window.res.save.talked[stage] ??= {};
        window.res.save.talked[stage][document.title] ??= {};
        this.#history = window.res.save.talked[stage][document.title];
    }
    
    static #loadChars() {
        document.querySelectorAll(".character").forEach(el => {
            const listen = (evt, func) => {
                el.addEventListener(evt, () => {
                    if (this.silence) func();
                });
            }
            const char = new CharObj(el);
            listen("pointerout", () => char.idle());
            listen("pointerover", () => char.hover());
            listen("click", () => this.#startDialogue(char));
        });
    }

    static async #transferDefs() {
        const data = await fetch("/client/modules/DH/choWheelGrads.svg").then(res => res.text());
        const tree = new DOMParser().parseFromString(data, "image/svg+xml");
        const defs = document.querySelector("#defs");
        tree.querySelectorAll("defs > *").forEach(child => {
            defs.appendChild(child);
        });
    }
    
    static async init() {
        if (!window.res.dialogues || this.#script) return;
        this.#loadBranch();
        this.#loadChars();
        await this.#transferDefs();
        
        if (CharObj.chars.length) {
            document.getElementById("content").appendChild(ChoiceHandler.cc.base);
        }
        
        ChoiceHandler.init();
    }
}


if (window.res) {
    DialogueHandler.init();
} else {
    window.pending ??= [];
    window.pending.push(DialogueHandler);
}

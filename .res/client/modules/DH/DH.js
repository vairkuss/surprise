/* Dialogue Handler */

import CharObj from "./CO.mjs";
import SB from "./SB.mjs"
import ChoiceHandler from "./CH.mjs"


class DialogueHandler {
    
    static #branch = {};
    static #history = {};
    static #replica;
    static #excerpt;
    static get silence() {
        return this.#excerpt == null && !SB.active.length;
    }
    
    static #updateHistory(char, value, relative) {
        const now = relative * (this.#history[char.name] ?? 0) + value;
        this.#history[char.name] = Math.min(now, this.#branch[char.name].length - 1);
    }

    static #startDialogue(char) {
        this.#excerpt = 0;
        this.#readDialogue(char);
    }
    
    static #readDialogue(char) {
        const freeze = ":not(.antifreeze) .btn";
        document.querySelectorAll(freeze).forEach(btn => {
            btn.classList.add("frozen");
        });
        addEventListener("dhDialogueEnd", () => {
            SB.remove();
            this.#updateHistory(char, 1, true);
            CharObj.idle();
            document.querySelectorAll(".frozen").forEach(btn => {
                btn.classList.remove("frozen");
            });
        }, { once: 1 });
        const dialogues = this.#branch[char.name];
        const now = this.#history[char.name] ?? 0;
        const dialogue = dialogues[now];
        const excerpt = dialogue[this.#excerpt];
        addEventListener("chChosen", e => {
            SB.remove().then(() => {
                this.#processChoice(e.detail, char);
            });
        }, { once: 1 });
        this.#readExcerpt(excerpt);
    }
    
    static #readExcerpt({ before, replicas, choice }) {
        this.#replica ??= 0;
        before?.forEach(({ id, pose }) => {
            CharObj.find(id).pose = pose;
        });
        replicas?.forEach(({ id, text, pose }, replica) => {
            addEventListener(`dhReplica${replica}`, () => {
                CharObj.find(id).say(text, pose, replica);
            }, { once: 1 });
        });
        this.#onContinue(replicas.length, choice);
    }
    
    static #onContinue(end, choice) {
        if (!SB.active.length) {
            SB.hit();
            this.call(`dhReplica${this.#replica++}`);
        }
        if (this.#replica >= end) {
            const { writer } = SB.active.at(-1) ?? {};
            if (writer) {
                writer.onWriteEnd(() => ChoiceHandler.setChoice(choice));
            } else {
                ChoiceHandler.setChoice(choice);
            }
        } else {
            addEventListener("click", () => {
                this.#onContinue(end, choice);
            }, { capture: 1, once: 1 });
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
                call("dhDialogueEnd");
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
        Object.assign(this.#branch, data.replicas);
        data.save.talked[document.title] ??= {};
        Object.assign(this.#history, data.save.talked[document.title]);
    }
    
    static #loadChars() {
        document.querySelectorAll(".character").forEach(el => {
            const addListener = (eName, func) => {
                el.addEventListener(eName, () => {
                    if (this.silence) func();
                });
            }
            const char = new CharObj(el);
            addListener("pointerout", () => char.idle());
            addListener("pointerover", () => char.hover());
            addListener("click", () => this.#startDialogue(char));
        });
    }
    
    static init() {
        if (this.#branch) return;
        this.#loadBranch();
        this.#loadChars();
        
        if (CharObj.chars.length) {
            root.appendChild(ChoiceHandler.cc.base);
        }
        
        ChoiceHandler.init();
    }
}


if (window.data == null) {
    if (window.pending == null) window.pending = [];
    window.pending.push(DialogueHandler);
} else DialogueHandler.init();

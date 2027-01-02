import SpeechWriter from "./SW.mjs";
import ChoiceChip from "./CC.mjs";
import ChoiceMenu from "./CM.mjs";


export default class ChoiceHandler {
    
    static cc = new ChoiceChip();
    
    static setChoice(choice) {
        console.log({choice, handler: this, cc: this.cc})
        if (choice?.constructor === Object) {
            this.cc.base.classList.remove("hidden");
            this.cm = new ChoiceMenu(choice);
            this.cc.base.appendChild(this.cm.menu);
        } else {
            addEventListener("click", () => {
                window.send("chChosen", choice ?? null);
            }, { capture: 1, once: 1 });
        }
    }

    static grabChip(evt) {
        const hidden = this.cc.chip.matches(".hidden");
        if (hidden || SpeechWriter.active.length) return;
        evt.preventDefault();
        const chipStyle = getComputedStyle(this.cc.chip);
        const x = evt.clientX - parseFloat(chipStyle.left);
        const y = evt.clientY - parseFloat(chipStyle.top);
        this.cc.dp = { x, y };
        this.cc.base.classList.add("active");
        this.cm.show();
        addEventListener("pointermove", this.onMove, true);
        addEventListener("pointerup", evt => {
            this.#makeChoice(evt); //////// глав подозреваемый
        }, { capture: 1, once: 1 });
    }

    static onMove(evt) {
        ChoiceHandler.dragChip(evt);
    }
    
    static dragChip(evt) {
        evt.preventDefault();
        this.cc.chip.style.left = evt.clientX - this.cc.dp.x + "px";
        this.cc.chip.style.top = evt.clientY - this.cc.dp.y + "px";
        this.cc.updateChain();
        const fired = document.elementsFromPoint(evt.clientX, evt.clientY);
        const field = fired.find(el => el.matches(".cho-field"));
        const href = field?.getAttribute("href");
        const id = parseInt(href?.slice(3));
        const cs = this.cm.wheel?.sectors[id];
        this.cm.wheel.sectors.forEach(sec => sec.deactivate());
        if (cs)  {
            cs.activate();
            this.cm.text.nodeValue = cs.text;
            cs.onReady(() => {
                if (!this.cc.blinking) {
                    this.cm.blinkText();
                }
                this.cc.setIcon(cs.icon);
                window.html.style.setProperty("--cur-color", cs.color);
            });
        } else {
            window.html.style.setProperty("--cur-color", "var(--m-color)");
        }
    }
    
    static #makeChoice(evt) {
        evt.preventDefault();
        removeEventListener("pointermove", this.onMove, true);
        const fired = document.elementsFromPoint(evt.clientX, evt.clientY);
        const field = fired.find(el => el.matches(".cho-field"));
        this.cm.hide();
        this.cc.base.classList.remove("active");
        this.cc.dp = null;
        const digit = field?.getAttribute("href").slice(3);
        const id = Number.isNaN(digit) ? digit : parseInt(digit);
        const cs = this.cm.wheel.sectors[id];
        const chosen = cs?.value;
        if (chosen === undefined) {
            return this.cc.retrieve();
        }
        setTimeout(() => {
            this.cc.retrieve();
            this.cc.setIcon();
            this.cm.menu.remove();
            this.cc.base.classList.add("hidden");
            window.html.style.setProperty("--cur-color", "var(--m-color)");
            window.send("chChosen", chosen);
        }, 0.4 * 1000);
    }

    static init() {
        this.cc.chip.addEventListener("pointerdown", evt => {
            this.grabChip(evt);
        }, true);
    }
}

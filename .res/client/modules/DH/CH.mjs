/* Choice Handler */

import SpeechBubble from "./SB.mjs";
import ChoiceChip from "./CC.mjs";
import ChoiceMenu from "./CM.mjs";


export default class ChoiceHandler {
    
    static cc = new ChoiceChip();
    
    static setChoice(choice) {
        if (choice?.constructor.name === "Object") {
            this.cc.base.classList.remove("hidden");
            this.cm = new ChoiceMenu(choice);
            this.cc.base.appendChild(this.cm.menu);
        } else {
            const detail = choice ?? null;
            const chosen = new CustomEvent("chChosen", { detail });
            body.addEventListener("click", () => {
                signal.dispatchEvent(chosen);
            }, { capture: 1, once: 1 });
        }
    }

    static grabChip(e) {
        const hidden = ChoiceHandler.cc.chip.matches(".hidden");
        if (hidden || SpeechBubble.active.length) return;
        e.preventDefault();
        const chipStyle = getComputedStyle(ChoiceHandler.cc.chip);
        const x = e.clientX - parseFloat(chipStyle.left);
        const y = e.clientY - parseFloat(chipStyle.top);
        ChoiceHandler.cc.dp = { x, y };
        ChoiceHandler.cc.base.classList.add("active");
        ChoiceHandler.cm.show();
    }
    
    static dragChip(e) {
        if (!this.cc.active) return;
        e.preventDefault();
        this.cc.chip.style.left = e.clientX - this.cc.dp.x + "px";
        this.cc.chip.style.top = e.clientY - this.cc.dp.y + "px";
        this.cc.updateChain();
        const fired = document.elementsFromPoint(e.clientX, e.clientY);
        const field = fired.find(el => el.matches(".cho-field"));
        const href = field?.getAttribute("href");
        const id = parseInt(href?.slice(3));
        const cs = this.cm.wheel?.sectors[id];
        this.cm.wheel.sectors.forEach(sec => sec.deactivate());
        if (cs == null)  {
            html.style.setProperty("--cur-color", "var(--m-color)");
        } else {
            cs.activate();
            this.cm.text.nodeValue = cs.text;
            cs.onReady(() => {
                if (!this.cc.blinking) {
                    this.cm.blinkText();
                }
                this.cc.setIcon(cs.icon);
                html.style.setProperty("--cur-color", cs.color);
            });
        }
    }
    
    static makeChoice(e) {
        if (!this.cc.active) return;
        e.preventDefault();
        const fired = document.elementsFromPoint(e.clientX, e.clientY);
        const field = fired.find(el => el.matches(".cho-field"));
        this.cm.hide();
        this.cc.base.classList.remove("active");
        this.cc.dp = null;
        const digit = field?.getAttribute("href").slice(3);
        const id = Number.isNaN(digit) ? digit : parseInt(digit);
        const cs = this.cm.wheel.sectors[id];
        const detail = cs?.value;
        if (detail === undefined) {
            return this.cc.retrieve();
        }
        setTimeout(() => {
            this.cc.retrieve();
            this.cc.setIcon();
            this.cm.menu.remove();
            this.cc.base.classList.add("hidden");
            html.style.setProperty("--cur-color", "var(--m-color)");
            const chosen = new CustomEvent("chChosen", { detail });
            signal.dispatchEvent(chosen);
        }, 0.4 * 1000);
    }
}

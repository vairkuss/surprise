import Board from "./scripts/B.mjs";


class Proposition {
    
    static async #loadCanvasSprites() {
        const { canvas } = window.res;
        for (const collectionName in canvas) {
            const collection = canvas[collectionName];
            for (const setName in collection) {
                const set = collection[setName];
                for (const sprite in set) {
                    await fetch(set[sprite]).then(res => res.bytes()).then(bytes => {
                        set[sprite] = new Uint8ClampedArray(bytes);
                    });
                }
            }
        }
    }
    
    static #developBlocks(blocks) {
        if (!blocks) {
            const lowest = ".block:not(:has(.block))";
            blocks = [...document.querySelectorAll(lowest)];
        }
        blocks = blocks.filter(Boolean);
        if (!blocks.length) return;
        const ringless = ".block:not(:has(> .inner-ring))";
        blocks.forEach(block => {
            if (!block.matches(ringless)) return;
            const ring = document.createElement("div");
            ring.classList.add("inner-ring");
            [...block.childNodes].forEach(child => {
                ring.appendChild(child);
            });
            block.appendChild(ring);
        });
        const parents = [];
        blocks.forEach(block => {
            const parent = block.closest(ringless);
            if (!parents.includes(parent) && parent) {
                parents.push(parent);
            }
        });
        this.#developBlocks(parents);
    }
    
    static init() {
        this.#loadCanvasSprites();
        this.#developBlocks();
        Board.init();
    }
}


if (window.res) {
    Proposition.init();
} else {
    window.pending ??= [];
    window.pending.push(Proposition);
}

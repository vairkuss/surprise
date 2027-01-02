/* SHELFAXY */


class Collection {
    
    static init() {
        // this.sc = loadScene("shelfaxy");
    }

    get sc() {
        console.log("scene loaded");
    }
}


window.prev = () => {
    Collection.sc;
}

window.next = () => {
    Collection.sc;
}


if (window.res) {
    Collection.init();
} else {
    window.pending ??= [];
    window.pending.push(Collection);
}

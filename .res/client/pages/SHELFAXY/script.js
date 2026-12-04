/* SHELFAXY */


class Collection {
    
    static init() {
        this.sc = loadScene("shelfaxy");
    }
}


window.prev = () => {
    Collection.sc;
}

window.next = () => {
    Colloction.sc;
}


if (window.data == null) {
    if (window.pending == null) window.pending = [];
    window.pending.push(Collection);
} else Collection.init();

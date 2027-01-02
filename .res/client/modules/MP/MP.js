import PlaylistManager from "./PM.mjs"


class MusicPlayer {
    
    static init() {
        console.log("MP inited");
    }
}


if (window.res) {
    MusicPlayer.init();
} else {
    window.pending ??= [];
    window.pending.push(MusicPlayer);
}


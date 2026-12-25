import PlaylistManager from "./PM.mjs"


class MusicPlayer {
    
    static init() {
        console.log("MP inited");
    }
}


if (!window.meta) {
    window.pending ??= [];
    window.pending.push(MusicPlayer);
} else {
    MusicPlayer.init();
}

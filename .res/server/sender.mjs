const MIME_TYPES = {
    default: "application/octet-stream",
    txt: "text/plain; charset=utf-8",
    csv: "text/plain; charset=utf-8",
    html: "text/html; charset=utf-8",
    css: "text/css",
    js: "text/javascript",
    mjs: "text/javascript",
    json: "application/json",
    png: "image/png",
    svg: "image/svg+xml",
    mp3: "audio/mp3",
    mp4: "video/mp4",
    ttf: "font/ttf",
    glb: "model/gltf-binary"
}


export default class RequestResponder {
    
    constructor(req, res) {
        this.req = req;
        this.res = res;
    }

    prepare(ext, code) {
        code ??= 200;
        const logTime = new Date(Date.now()).toLocaleTimeString("en-GB");
        const method = this.req.method.padStart(4);
        const type = ext.padStart(4);
        console.log(`$ [${logTime}] <${code}> ${method} ${type}: ${this.req.url}`);
        this.res.writeHead(code, { "Content-Type": MIME_TYPES[ext] ?? MIME_TYPES.default });
    }
    
    sendData({ data, ext, code }) {
        this.prepare(ext, code);
        this.res.end(data);
    }

    sendObj(obj) {
        const data = JSON.stringify(obj);
        this.sendData({ data, ext: "json"});
    }

    sendText(data) {
        this.sendData({ data, ext: "txt"});
    }
    
    async streamData({ stream, ext, code }) {
        this.prepare(ext, code);
        try {
            for await (const chunk of stream) {
                // console.log(chunk);
                if (!this.res.write(chunk)) {
                    await new Promise((res, rej) => {
                        const cleanup = () => {
                            this.res.off("drain", drain);
                            this.res.off("close", close);
                        }
                        const drain = () => {
                            cleanup();
                            res();
                        }
                        const close = () => {
                            cleanup();
                            rej(new Error("Client closed connection"));
                        }
                        this.res.once("drain", drain);
                        this.res.once("close", close);
                    });
                }
            }
            this.res.end();
        } catch (e) {
            const errTime = new Date(Date.now()).toLocaleTimeString("en-GB");
            console.log(`$ [${errTime}] <500> SENDER ERROR: ${e}`);
            this.res.destroy(e);
        }
    }

    async *getJSONStream(value) {
        if (value === null || typeof value !== "object") {
            yield JSON.stringify(value);
            return;
        }

        if (value instanceof Array) {
            value = value.filter(item => item !== undefined);
            yield '[';
            for (let i = 0; i < value.length; i++) {
                if (i > 0) yield ",";
                yield* this.getJSONStream(value[i]);
            }
            yield ']';
            return;
        }

        yield '{';
        let firstKey = true;
        for (const key of Object.keys(value)) {
            if (key.startsWith("_")) continue;
            const item = value[key];
            if (item instanceof Function || typeof item === "symbol" || item === undefined) {
                continue;
            }

            if (!firstKey) yield ',';
            firstKey = false;

            yield JSON.stringify(key);
            yield ':';
            yield* this.getJSONStream(item);
        }
        yield '}';
    }

    async streamObj(obj) {
        const stream = this.getJSONStream(obj);
        await this.streamData({ stream, ext: "json" });
    }
}

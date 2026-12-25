import ParticleObj from "./PO.mjs";
import ParticleForm from "./PF.mjs";


export default class ParticleGenerator {
    
    static canvas = document.querySelector("#particles");
    static ctx = this.canvas.getContext("2d");
    static generators = [];
    static fps = 60;

    static pause() {
        if (this.render == null) {
            this.render = setInterval(() => {
                this.generators.forEach(pg => pg.render());
            }, 1 / this.fps * 1000);
        } else {
            clearInterval(this.render);
            this.render = null;    
        }
    }

    static init() {
        this.pause();
        window.pg = {};
        window.pg.add = config => new this(config);
        window.pg.list = () => this.generators;
    }
    
    constructor(config) {
        ParticleGenerator.generators.push(this);
        this.config = config;
        this.particles = [];
    }
    
    spawn() {
        const defined = this.config.define(this.ctxg);
        const po = new ParticleObj(defined);
        this.particles.push(po);
        setTimeout(() => {
            poId = this.particles.findIndex(po);
            if (poId >= 0) {
                this.particles.splice(poId, 1);
            }
        }, this.config.lifespan * 1000);
    }
    
    render() {
        for (const po of this.particles) {
            po.update;
        };
    }
    
    remove() {
        const pgId = this.generators.findIndex(x => x === pg);
        if (pgId >= 0) {
            this.generators.splice(pgId, 1);
        }
    }
}


if (!window.meta) {
    window.pending ??= [];
    window.pending.push(ParticleGenerator);
} else {
    ParticleGenerator.init();
}

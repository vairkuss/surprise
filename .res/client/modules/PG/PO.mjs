/* Particle Object */


export default class PO {
    
    constructor(config) {
        this.started = Date.now();
        Object.assign(this, config.particle);
        // NOTE:
        //  x, y, rad, span, formFn, velFn, rotFn, sizeFn
    }

    update() {
        const elapsed = (Date.now() - this.started) / this.span;
        if (elapsed >= 1) return true;
        this.x += this.vel * Math.cos(this.rad);
        this.y -= this.vel * Math.sin(this.rad);
        this.vel = this.velFn(elapsed);
        this.rad = this.rotFn(elapsed) * Math.PI / 50;
        this.size = sizeFn(elapsed)
        this.drawFn();
    }
}

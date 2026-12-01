/* Particle Object */

import PA from "./PA.mjs";


export default class PO {
    
    constructor(config) {
        this.lifespan = (Math.random() * 2 - 1) * Math.random()
        this.living = 0;
        this.life = setInterval(() => {
            if (this.living >= 1) {
                this.living += 0.01;
            } else {
                clearInterval(this.life);
            }
        }, config.lifespan / 100);
        this.config = config;
    }

    __move() {
        this.config.x += Math.cos(this.config.vel);
        this.config.y -= Math.sin(this.config.vel);
        this.config.vel += this.config.a(this.living);
    }

    __rotate() {
        this.config.rad += this.config.rotation(this.living);
    }
    
    __draw() {
        this.config.drawFunc();       
    }

    update() {
        this.__move();
        this.__rotate();
        this.__draw();
    }
}

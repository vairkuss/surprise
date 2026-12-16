/* Function Generator */

import BG from "./BG.mjs";


export default class PolynomialApproximation { 

    constructor(points=[]) {
        const matrix = points.map(([x, y]) => {
            const expos = points.map((_, i) => {
                return x ** (points.length - i - 1);
            });
            return expos.concat(y);
        });
        matrix.sort((a, b) => b[0] - a[0]);
        for (let stair = 0; stair < matrix.length; stair++) {
            for (let row = 0; row < matrix.length; row ++) {
                const factor = matrix[stair][stair];
                if (row === stair) {
                    for (let i = 0; i <= matrix.length; i++) {
                        matrix[row][i] /= factor;
                    }
                } else {
                    const bias = matrix[row][stair] / factor;
                    for (let i = 0; i <= matrix.length; i++) {
                        matrix[row][i] -= matrix[stair][i] * bias;
                    }
                }
            }
        }
        this.factors = matrix.map(row => row.pop());
        this.points = points;
    }

    fn(x) {
        const sum = this.factors.reduce((sum, k, i) => {
            const expo = this.factors.length - 1 - i;
            return sum + k * (x ** expo);
        }, 0);
        return +sum.toFixed(5);
    }

    randFn(x) {
        const biased = this.points.map(([x, y]) => [x, BG.bias(y)]);
        const pa = new PolynomialApproximation(biased);
        return pa.fn(x);
    }
}


export class EaseIn extends PolynomialApproximation {
    
    constructor() {
        super([
            [0.0, 1.00],
            [0.2, 0.65],
            [0.5, 0.25],
            [0.8, 0.05],
            [1.0, 0.00]
        ]);
    }
}


export class EaseOut extends PolynomialApproximation {
    
    constructor() {
        super([
            [0.0, 0.00],
            [0.2, 0.05],
            [0.5, 0.25],
            [0.8, 0.65],
            [1.0, 1.00]
        ]);
    }
}


export class EaseInOut extends PolynomialApproximation {
    
    constructor() {
        super([
            [0.0, 0.00],
            [0.2, 0.75],
            [0.5, 0.90],
            [0.8, 0.75],
            [1.0, 0.00]
        ]);
    }
}

/* Function Generator */


export default class PA { // Polynomial Approximation 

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

    randFn(x, stDev=0.08) {
        const biased = this.points.map(([x, y]) => {
            // Z = sqrt(-2 * ln(U1)) * cos(2 * PI * U2)
            const pt1 = Math.sqrt(-2 * Math.log(Math.random()));
            const pt2 = Math.cos(2 * Math.PI * Math.random());
            const stDistr = pt1 * pt2;
            // N ~ µ + Z * σ
            const normalisedBias = 0 + stDistr * stDev;
            return [x, y + normalisedBias];
        });
        const pa = new PA(biased);
        return pa.fn(x);
    }
}


export class EI extends PA { // Ease In
    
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


export class EO extends PA { // Ease Out
    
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


export class IO extends PA { // ease In and Out
    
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


window.io = new IO();

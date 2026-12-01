/* Function Generator */


export class PA { // Polynomial Approximation 

    constructor(points) {
        const matrix = this.__pointsToMatrix(points);
        matrix.sort((a, b) => b[0] - a[0]);
        this.factors = this.__gaussJordan(matrix);
    }

    __pointsToMatrix(points) {
        return points.map(([x, y]) => {
            const expos = points.map((_, i) => {
                return x ** (points.length - i - 1);
            });
            return expos.concat(y);
        });
    }
    
    __gaussJordan(matrix) {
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
        return matrix.map(row => +row.at(-1).toFixed(5));
    }

    fn(x) {
        const sum = this.factors.reduce((sum, k, i) => {
            return sum + k * (x ** i);
        }, 0);
        console.log(sum);
        return +sum.toFixed(5);
    }
}


export default class FG {
    
    constructor(points) {
        this.__points = points;
        const pa = new PA(points);
        this.f = pa.fn.bind(pa);
    }
    
    get __biased() {
        return Array.from(this.__points, ([x, y]) => {
            // Z = sqrt(-2 * ln(U1)) * cos(2 * PI * U2)
            const pt1 = Math.sqrt(-2 * Math.log(Math.random()));
            const pt2 = Math.cos(2 * Math.PI * Math.random());
            const stDistr = pt1 * pt2;
            const stDev = 0.2;
            // N ~ µ + σ * Z
            const normalisedBias = 0 + stDev * stDistr;
            return [x, y + normalisedBias];
        });
    }

    get randF() {
        const biased = this.__biased;
        const pa = new PA(biased);
        console.log({ biased, pa, fg: this });
        return pa.fn.bind(pa);
    }
}


export class InOut extends FG {
    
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


const io = new InOut();
window.f = x => io.f(x);
window.rf = x => io.randF(x);

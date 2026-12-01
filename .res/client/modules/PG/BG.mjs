/* Bias Generator */


export default class BG { // Bias Generator

    static bias(x, stDev=0.08) {
        // Z = sqrt(-2 * ln(U1)) * cos(2 * PI * U2)
        const pt1 = Math.sqrt(-2 * Math.log(Math.random()));
        const pt2 = Math.cos(2 * Math.PI * Math.random());
        const stDistr = pt1 * pt2;
        // N ~ µ + Z * σ
        const normalisedBias = 0 + stDistr * stDev;
        return x + normalisedBias;
    }
}

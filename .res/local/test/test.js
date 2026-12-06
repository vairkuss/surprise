import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";


const out = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});
out.setClearColor(0x000000, 0)
out.setPixelRatio(Math.min(devicePixelRatio, 2));
out.setSize(innerWidth, innerHeight);
out.outputColorSpace = THREE.SRGBColorSpace;
out.domElement.id = "canvas";
document.body.append(out.domElement);


const sc = new THREE.Scene();

const ambientLight = new THREE.HemisphereLight(0xffffff, 0x444455, 1);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sc.add(ambientLight, sun);

const cam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 3);
cam.position.set(0, 1, 1.8);
cam.lookAt(new THREE.Vector3(0, 0.8, 0));
sc.add(cam);


const loader = new GLTFLoader();

function load(path) {
    return new Promise((res, rej) => {
        loader.load(path, gltf => {
            const model = gltf.scene
            console.log(`loaded ${model.name} from "${path}"`);
            res(model);
        }, evt => {
            if (evt.total > 0) {
                const totalLen = `${evt.total}`.length;
                const fractionSting = `${evt.loaded}`.padEnd(totalLen) + "/" + evt.total;
                const fraction = evt.loaded / evt.total;
                console.log(`loading "${path}": ${fractionSting} - ${fraction * 100}%`);
            }
        }, err => {
            console.error(`error loading "${path}":`, err);
            rej();
        });
    });
}


load("../imgs/models/test/test.glb").then(model => {
    
    model.position.set(0, 0, 0);
    model.rotation.set(0, 0, 0);
    model.scale.setScalar(1);
    sc.add(model);

    addEventListener("resize", () => {
        cam.aspect = innerWidth / innerHeight;
        out.domElement.width = innerWidth;
        out.domElement.height = innerHeight;
        out.domElement.style.width = `${innerWidth}px`;
        out.domElement.style.height = `${innerHeight}px `;
    });
     
    const clk = new THREE.Timer();
    
    function animate(timestamp) {
        requestAnimationFrame(animate);
    
        clk.update(timestamp);
        const d = clk.getDelta();    
        model.rotation.y += 2 * d;
    
        out.render(sc, cam);
    }
    
    animate();
});

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";


const out = new THREE.WebGLRenderer({ antialias: true });
out.setPixelRatio(Math.min(devicePixelRatio, 2));
out.setSize(innerWidth, innerHeight);
out.outputColorSpace = THREE.SRGBColorSpace;

console.log(out.domElement.id);
out.domElement.id = "canvas";
document.body.append(out.domElement);


const sc = new THREE.Scene();

const light = new THREE.HemisphereLight(0xffffff, 0x444455, 2);
const sun = new THREE.DirectionalLight(0xffffff, 3);
sc.add(light, sun);

const cam = new THREE.PerspectiveCamera(90, innerWidth / innerHeight, 0.1, 2);
cam.position.set(0, 1, 0.6);
cam.lookAt(new THREE.Vector3(0, 0.5, 0));


const loader = new GLTFLoader();

function load(path) {
    loader.load(path, gltf => {
        const model = gltf.scene;
        model.position.set(0, 0, 0);
        model.rotation.set(0, 0, 0);
        model.scale.setScalar(1);
        
        sc.add(model);
    
        console.log("loaded", model.name, "from", path);
    }, event => {
        if (event.total > 0) {
            console.log("reading from", path + "...");
        }
    });
}

load("local/imgs/models/test/test.glb")

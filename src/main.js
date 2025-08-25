import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { ARButton } from "three/examples/jsm/webxr/ARButton.js";

let camera, scene, renderer, controller, reticle, mixer, clock;
clock = new THREE.Clock();

init();
animate();

function init() {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
        70,
        window.innerWidth / window.innerHeight,
        0.01,
        20
    );

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.xr.enabled = true; // ✅ aktifkan XR
    document.body.appendChild(renderer.domElement);

    // Tombol AR
    document.body.appendChild(ARButton.createButton(renderer, { requiredFeatures: ["hit-test"] }));

    // Cahaya
    const light = new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1);
    scene.add(light);

    // Reticle (penanda tempat model di-ground plane)
    reticle = new THREE.Mesh(
        new THREE.RingGeometry(0.15, 0.2, 32).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x00ff00 })
    );
    reticle.matrixAutoUpdate = false;
    reticle.visible = false;
    scene.add(reticle);

    // Controller → untuk "tap" layar
    controller = renderer.xr.getController(0);
    controller.addEventListener("select", onSelect);
    scene.add(controller);
}

let model;
function onSelect() {
    if (reticle.visible && !model) {
        const loader = new FBXLoader();
        loader.load("/model.glb", (object) => {
            mixer = new THREE.AnimationMixer(object);
            if (object.animations.length > 0) {
                const action = mixer.clipAction(object.animations[0]);
                action.play();
            }
            object.scale.set(0.01, 0.01, 0.01);
            object.position.setFromMatrixPosition(reticle.matrix); // ✅ taruh di lantai
            model = object;
            scene.add(model);
        });
    }
}

function animate() {
    renderer.setAnimationLoop(render);
}

function render(timestamp, frame) {
    if (mixer) mixer.update(clock.getDelta());

    if (frame) {
        const referenceSpace = renderer.xr.getReferenceSpace();
        const session = renderer.xr.getSession();

        const viewerPose = frame.getViewerPose(referenceSpace);
        if (viewerPose) {
            const hitTestResults = frame.getHitTestResults(session.requestReferenceSpace);
        }
    }

    renderer.render(scene, camera);
}

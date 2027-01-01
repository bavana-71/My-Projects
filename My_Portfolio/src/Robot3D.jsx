import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* A live 3D campus robot built from shapes (no model file needed).
   busy = true  -> it types on its keyboard while the answer appears
   busy = false -> it looks up and waves */
export default function Robot3D({ busy }) {
  const mountRef = useRef(null);
  const busyRef = useRef(busy);
  const [failed, setFailed] = useState(false);
  busyRef.current = busy;

  useEffect(() => {
    const mount = mountRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0.6, 9.5);
    camera.lookAt(0, 0.22, 0);

    // soft studio reflections give the smooth "toy" finish
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = room.texture;
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(3, 5, 6);
    scene.add(sun);

    const soft = (color, roughness = 0.38) => new THREE.MeshStandardMaterial({ color, roughness, envMapIntensity: 0.55 });
    const white = soft(0xc9d2dd);
    const blue = soft(0x4f86b3);
    const dark = soft(0x2a303a, 0.5);
    const screen = soft(0x070a10, 0.12);
    const flat = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
    const cyan = flat(0x6fefff);
    const black = flat(0x06121a);
    const shine = flat(0xffffff);
    const tongue = flat(0xff7d9c);

    const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    const ball = (r) => new THREE.SphereGeometry(r, 40, 32);
    const pill = (r, len) => new THREE.CapsuleGeometry(r, len, 8, 20);
    const ring = (r, t) => new THREE.TorusGeometry(r, t, 16, 48);
    const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 6, r);
    // flat panel with rounded corners for the face screen
    const panel = (w, h, r) => {
      const x = w / 2, y = h / 2, shape = new THREE.Shape();
      shape.moveTo(-x + r, -y);
      shape.lineTo(x - r, -y);
      shape.quadraticCurveTo(x, -y, x, -y + r);
      shape.lineTo(x, y - r);
      shape.quadraticCurveTo(x, y, x - r, y);
      shape.lineTo(-x + r, y);
      shape.quadraticCurveTo(-x, y, -x, y - r);
      shape.lineTo(-x, -y + r);
      shape.quadraticCurveTo(-x, -y, -x + r, -y);
      return new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4, curveSegments: 16 });
    };
    const disc = (r, from, arc) => new THREE.CircleGeometry(r, 40, from, arc);

    const robot = new THREE.Group();
    scene.add(robot);

    // Head: rounded helmet, screen face, big eyes, smile, ear cups, antennae
    const head = new THREE.Group();
    head.position.y = 0.95;
    robot.add(head);
    add(head, box(2.3, 1.85, 1.6, 0.72), white);
    add(head, panel(1.84, 1.32, 0.52), blue, 0, -0.04, 0.72);
    add(head, panel(1.68, 1.16, 0.46), screen, 0, -0.04, 0.765);
    const eyes = [-0.4, 0.4].map((x) => {
      const eye = new THREE.Group();
      eye.position.set(x, 0.09, 0.9);
      head.add(eye);
      add(eye, disc(0.27), cyan);
      add(eye, disc(0.185), black, 0.025, 0.02, 0.005);
      add(eye, disc(0.07), shine, 0.09, 0.09, 0.01);
      add(eye, disc(0.032), shine, -0.07, -0.08, 0.01);
      return eye;
    });
    add(head, disc(0.18, Math.PI, Math.PI), cyan, 0, -0.27, 0.9);
    add(head, disc(0.085, Math.PI, Math.PI), tongue, 0, -0.34, 0.905);
    add(head, box(0.55, 0.16, 0.5, 0.07), blue, 0, 0.96);
    const tips = [-1, 1].map((side) => {
      add(head, new THREE.CylinderGeometry(0.4, 0.4, 0.24, 40), blue, side * 1.18).rotation.z = Math.PI / 2;
      add(head, ring(0.27, 0.07), white, side * 1.31).rotation.y = Math.PI / 2;
      const stalk = new THREE.Group();
      stalk.position.set(side * 1.16, 0.34, 0);
      stalk.rotation.z = -side * 0.22;
      head.add(stalk);
      add(stalk, new THREE.CylinderGeometry(0.03, 0.04, 0.85, 16), white, 0, 0.42);
      return add(stalk, ball(0.1), blue, 0, 0.88);
    });

    // Body: round tummy with a chest button, short legs, chunky shoes
    add(robot, new THREE.CylinderGeometry(0.24, 0.28, 0.24, 24), dark, 0, -0.04);
    add(robot, pill(0.62, 0.28), blue, 0, -0.76).scale.set(1.08, 1, 0.9);
    add(robot, ring(0.655, 0.018), white, 0, -1.02).rotation.x = Math.PI / 2;
    add(robot, ring(0.24, 0.05), white, 0, -0.6, 0.58);
    add(robot, disc(0.2), blue, 0, -0.6, 0.575);
    const button = add(robot, ring(0.08, 0.022), flat(0xffe27a), 0, -0.6, 0.6);
    [-0.34, 0.34].forEach((x) => {
      add(robot, new THREE.CylinderGeometry(0.15, 0.15, 0.3, 20), dark, x, -1.6);
      add(robot, box(0.52, 0.36, 0.68, 0.17), blue, x, -1.87, 0.08);
      add(robot, box(0.56, 0.13, 0.72, 0.06), white, x, -2.02, 0.08);
    });

    // Arms: shoulder -> elbow -> mitten with three little fingers
    const makeArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.74, -0.43, 0);
      robot.add(shoulder);
      add(shoulder, ball(0.22), blue);
      add(shoulder, pill(0.11, 0.34), dark, 0, -0.28);
      const elbow = new THREE.Group();
      elbow.position.y = -0.5;
      shoulder.add(elbow);
      add(elbow, pill(0.24, 0.24), white, 0, -0.26);
      add(elbow, ring(0.238, 0.04), blue, 0, -0.36).rotation.x = Math.PI / 2;
      const fingers = [-0.13, 0, 0.13].map((x) => add(elbow, pill(0.055, 0.14), dark, x, -0.68));
      return { shoulder, elbow, fingers, side };
    };
    const left = makeArm(-1);
    const right = makeArm(1);

    // Small floating keyboard
    const board = new THREE.Group();
    board.position.set(0, -1.28, 1.18);
    board.rotation.x = 0.42;
    scene.add(board);
    add(board, box(1.85, 0.1, 0.68, 0.045), white);
    const keys = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 7; col++) {
        const material = new THREE.MeshStandardMaterial({ color: 0x6d8fae, emissive: 0x35c6ff, emissiveIntensity: 0 });
        keys.push(add(board, box(0.2, 0.07, 0.15, 0.025), material, (col - 3) * 0.245, 0.07, (row - 1) * 0.2));
      }
    }

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the whole robot visible in narrow boxes
      camera.zoom = Math.min(0.95, w / h / 0.8);
      camera.updateProjectionMatrix();
    };
    const sizeWatcher = new ResizeObserver(resize);
    sizeWatcher.observe(mount);
    resize();

    // Head follows the visitor's pointer a little
    let lookX = 0;
    const onMove = (e) => (lookX = (e.clientX / window.innerWidth - 0.5) * 0.5);
    window.addEventListener('pointermove', onMove);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mix = 0; // 0 = waving, 1 = typing
    let raf = 0;
    let visible = true;
    const lerp = THREE.MathUtils.lerp;

    const frame = (ms) => {
      const t = still ? 0 : ms / 1000;
      mix = still ? 1 : lerp(mix, busyRef.current ? 1 : 0, 0.09);

      robot.position.y = Math.sin(t * 2) * 0.04;
      robot.rotation.y = lerp(0.12, -0.05, mix) + Math.sin(t * 0.7) * 0.06;
      head.rotation.x = lerp(-0.03, 0.2, mix) + Math.sin(t * 8) * 0.012 * mix;
      head.rotation.y = lerp(head.rotation.y, lookX, 0.06);
      head.rotation.z = Math.sin(t * 1.4) * 0.04;
      eyes.forEach((eye) => (eye.scale.y = t % 3.6 > 3.45 ? 0.12 : 1));
      tips.forEach((tip) => tip.scale.setScalar(1 + Math.max(0, Math.sin(t * 5)) * 0.25 * mix));
      button.scale.setScalar(1 + Math.sin(t * 3) * 0.08);

      [left, right].forEach((arm) => {
        const tap = Math.sin(t * 18 + (arm.side > 0 ? Math.PI : 0));
        const waving = arm.side > 0;
        // typing pose
        const typeSX = -0.55 + tap * 0.04;
        const typeSZ = arm.side * 0.12;
        const typeEX = -0.85 + tap * 0.16;
        const typeEZ = -arm.side * 0.18;
        // idle pose: left hand waves, right hand rests
        const idleSX = 0;
        const idleSZ = waving ? 1.45 : -0.5;
        const idleEX = 0;
        const idleEZ = waving ? 1.2 + Math.sin(t * 7) * 0.35 : -0.1;
        arm.shoulder.rotation.set(lerp(idleSX, typeSX, mix), 0, lerp(idleSZ, typeSZ, mix));
        arm.elbow.rotation.set(lerp(idleEX, typeEX, mix), 0, lerp(idleEZ, typeEZ, mix));
        arm.fingers.forEach((f, i) => (f.position.y = -0.68 + Math.sin(t * 24 + i * 2 + arm.side) * 0.04 * mix));
      });

      board.visible = mix > 0.15;
      board.scale.setScalar(Math.max(0.01, mix));
      const beat = Math.floor(t * 14);
      keys.forEach((k, i) => {
        const pressed = busyRef.current && (i * 7 + beat * 5) % 27 < 3;
        k.material.emissiveIntensity = pressed ? 1.4 : 0;
        k.position.y = pressed ? 0.045 : 0.07;
      });

      renderer.render(scene, camera);
      raf = visible && !still ? requestAnimationFrame(frame) : 0;
    };

    // Only animate while the project card is on screen
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    seen.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sizeWatcher.disconnect();
      window.removeEventListener('pointermove', onMove);
      room.dispose();
      pmrem.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={mountRef} className="robot-stage" role="img" aria-label="3D robot of the VCET chatbot">
      {failed && <img src="/campus-buddy.png" alt="" />}
    </div>
  );
}
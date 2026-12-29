import { NeutralToneMapping, DirectionalLight, Group, PerspectiveCamera, PMREMGenerator, Quaternion, Scene, Vector3, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const LIFT = {
  camera_bracket: [-0.75, 0.12], depth_camera: [-0.75, 0.12], depth_eyes: [-0.75, 0.12], mono_camera: [-0.75, 0.12], mono_lens: [-0.75, 0.12], mono_eye: [-0.75, 0.12],
  robot_plate: [0, 1.45], gearmotor: [0, 1.3], lead_screw: [0, 1.3], motor_mount: [0, 0.98], nut: [0, 0.84], spring: [0, 0.66], plunger: [0, 0.42],
  robot_board_set: [1.05, 0], spring_pins: [1.05, 0], pin_guard: [0, -0.42], lock_ring: [0, -0.62], tool_board_set: [0, -0.72], tool_plate: [0, -1], tool: [0, -1.35],
};
const MINI = {
  camera_bracket: [0.3, 0.42], depth_camera: [0.3, 0.42], depth_eyes: [0.3, 0.42], mono_camera: [0.3, 0.42], mono_lens: [0.3, 0.42], mono_eye: [0.3, 0.42],
  robot_half: [0, 0.42], mini_robot_board_set: [0, 0.2], spring_pins: [0, 0.2], detent_balls: [0, 0.08], mini_tool_board_set: [0, -0.12], gold_pads: [0, -0.12], tool_half: [0, -0.32], tool: [0, -0.55],
};
const VIEW = { s: [-0.32, 2.5, 4.2, 0.05], m: [-0.2, 5.4, 9.8, 0.2], l: [-0.3, 6.2, 10.8, 0.2], twin: [-0.35, 6.4, 8.6, 0.2] };
const EYES = Object.fromEntries(['camera_bracket', 'depth_camera', 'depth_eyes', 'mono_camera', 'mono_lens', 'mono_eye'].map((n) => [n, [-0.7, -0.1, 0]]));
const RELEASE = 0.07;
const TURN_AXIS = new Vector3(1, -1, 0).normalize();

class ClickViewer extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.state = { size: 'l', tool: 'gripper', apart: 0, open: 0 };
    this.now = { apart: 0, open: 0 };
    this.cache = {};
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.9;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline:none';
    this.append(this.renderer.domElement);
    this.scene = new Scene();
    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new DirectionalLight(0xffffff, 1.6);
    key.position.set(-3, 5, 4);
    this.scene.add(key);
    this.camera = new PerspectiveCamera(32, 1, 0.05, 100);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.controls.autoRotateSpeed = 0.9;
    this.controls.addEventListener('start', () => { this.controls.autoRotate = false; });
    this.sizer = new ResizeObserver(() => this.resize());
    this.sizer.observe(this);
    this.watcher = new IntersectionObserver(([e]) => {
      this.renderer.setAnimationLoop(e.isIntersecting ? () => this.tick() : null);
    });
    this.watcher.observe(this);
    this.resize();
    this.show();
  }

  disconnectedCallback() {
    this.renderer.setAnimationLoop(null);
    this.sizer.disconnect();
    this.watcher.disconnect();
    this.renderer.dispose();
  }

  set(next) {
    const before = this.state.size;
    Object.assign(this.state, next);
    if (before !== this.state.size) this.show();
    else this.pickTool();
  }

  async show() {
    const size = this.state.size;
    this.setAttribute('data-state', 'loading');
    try {
      this.cache[size] ||= new GLTFLoader().loadAsync(`/click/click_${size}.glb`).then((g) => this.prepare(size, g.scene));
      const model = await this.cache[size];
      if (size !== this.state.size) return;
      if (this.model) this.scene.remove(this.model.group);
      this.model = model;
      this.scene.add(model.group);
      this.now = { apart: this.state.apart, open: this.state.open };
      this.pickTool();
      this.frame();
      this.setAttribute('data-state', 'ready');
      this.dispatchEvent(new CustomEvent('viewer-ready'));
    } catch {
      delete this.cache[size];
      this.setAttribute('data-state', 'failed');
      this.dispatchEvent(new CustomEvent('viewer-failed'));
    }
  }

  prepare(size, scene) {
    const group = new Group();
    group.add(scene);
    const nodes = [];
    scene.traverse((o) => {
      nodes.push({ o, name: o.name.replace(/\s/g, '_').replace(/\d{3}$/, ''), at: o.position.clone(), turn: o.quaternion.clone(), scale: o.scale.clone() });
      if (o.isMesh) o.frustumCulled = false;
    });
    return { size, group, nodes };
  }

  pickTool() {
    if (!this.model || this.model.size === 'twin') return;
    for (const n of this.model.nodes) if (n.name.startsWith('tool_') && ['gripper', 'suction', 'screwdriver'].includes(n.name.slice(5))) n.o.visible = n.name.slice(5) === this.state.tool;
  }

  frame() {
    const view = VIEW[this.model.size];
    const wide = Math.max(1, 1.15 / this.camera.aspect);
    this.wide = wide;
    this.controls.target.set(view[3], view[0], 0);
    this.camera.position.set(0.62, 0.36, 0.78).normalize().multiplyScalar((view[1] + (view[2] - view[1]) * this.now.apart) * wide).add(this.controls.target);
    this.controls.update();
  }

  resize() {
    const w = this.clientWidth || 1;
    const h = this.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.model) this.frame();
  }

  tick() {
    this.now.apart += (this.state.apart - this.now.apart) * 0.16;
    this.now.open += (this.state.open - this.now.open) * 0.1;
    if (this.model) this.move(this.now.apart, this.now.open);
    if (this.model) {
      const [, near, far] = VIEW[this.model.size];
      const arm = this.camera.position.clone().sub(this.controls.target).setLength((near + (far - near) * this.now.apart) * this.wide);
      this.camera.position.copy(this.controls.target).add(arm);
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  move(apart, open) {
    const { size, nodes } = this.model;
    if (size === 'twin') {
      const q = new Quaternion().setFromAxisAngle(TURN_AXIS, Math.PI * open);
      for (const n of nodes) {
        const out = { robot_plate: [0, 0.6, 0], swap_motor: [-0.78, 0.78, 0], index_pin: [-0.53, 0.53, 0], bearing: [0.2, -0.2, 0], ...EYES }[n.name];
        if (out) n.o.position.set(n.at.x + out[0] * apart, n.at.y + out[1] * apart, n.at.z);
        if (n.name === 'spin') {
          n.o.quaternion.copy(q);
          n.o.position.set(0.55 * apart, -0.55 * apart, 0);
        }
      }
      return;
    }
    const table = size === 's' ? MINI : LIFT;
    const lift = Math.min(1, open * 1.6 - 0.6);
    for (const n of nodes) {
      const isTool = /^tool_(gripper|suction|screwdriver)$/.test(n.name);
      const v = isTool ? table.tool : table[n.name];
      const ball = n.name.startsWith('ball_');
      const robotSide = !isTool && !['tool_plate', 'lock_ring', 'tool_board_set', 'tool_half', 'gold_pads', 'mini_tool_board_set'].includes(n.name) && (v || ball || n.name === 'body' || n.name === 'dowel_pins');
      if (!robotSide && !v) continue;
      const rise = robotSide ? Math.max(0, lift) * (size === 's' ? 0.16 : 0.4) * (1 - apart) : 0;
      let y = n.at.y + (v ? v[1] * apart : 0) + rise;
      let x = n.at.x + (v ? v[0] * apart : 0);
      let z = n.at.z;
      const go = Math.min(1, open * 1.8);
      if (n.name === 'plunger' || n.name === 'nut') y -= RELEASE * go;
      if (ball) {
        const r = Math.hypot(n.at.x, n.at.z);
        const k = (r - (size === 'l' ? 0.0256 : 0.0192) * Math.max(0, go * 1.6 - 0.6)) / r;
        x *= k;
        z *= k;
      }
      n.o.position.set(x, y, z);
      if (size === 's' && robotSide) {
        n.o.quaternion.copy(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), (-40 * Math.PI / 180) * go)).multiply(n.turn);
      }
    }
  }
}

if (!customElements.get('click-viewer')) customElements.define('click-viewer', ClickViewer);

import * as THREE from 'three';

/** Camera distance is chosen so that, on the z = 0 plane, one world unit is one CSS pixel. */
export class Studio {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(24, 1, 10, 12000);
  readonly key = new THREE.DirectionalLight(0xffffff, 1.6);
  readonly rim = new THREE.DirectionalLight(0x3aa0ff, 3.2);
  width = 1;
  height = 1;
  private env: THREE.WebGLRenderTarget;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = buildSoftboxRoom();
    this.env = pmrem.fromScene(room, 0.025);
    pmrem.dispose();
    disposeTree(room);
    this.scene.environment = this.env.texture;

    this.key.position.set(-0.6, 1, 0.9);
    this.rim.position.set(1, 0.35, -0.35);
    this.scene.add(this.key, this.rim);
  }

  resize(width: number, height: number, maxDpr: number) {
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height, false);
    const distance = height / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.camera.aspect = width / height;
    this.camera.position.set(0, 0, distance);
    this.camera.near = distance / 40;
    this.camera.far = distance * 4;
    this.camera.updateProjectionMatrix();
  }

  /** CSS pixel (origin top left) to world position on the z = 0 plane. */
  toWorld(x: number, y: number, z = 0) {
    return new THREE.Vector3(x - this.width / 2, this.height / 2 - y, z);
  }

  toScreen(v: THREE.Vector3) {
    const p = v.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * this.width, y: ((1 - p.y) / 2) * this.height };
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    disposeTree(this.scene);
    this.env.dispose();
    this.renderer.dispose();
  }
}

export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
    mats.forEach((m) => {
      Object.values(m).forEach((v) => v instanceof THREE.Texture && v.dispose());
      m.dispose();
    });
  });
}

/** Product-photo lighting: a dark room with a few large softboxes to reflect. */
function buildSoftboxRoom() {
  const room = new THREE.Scene();
  room.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(20, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0x0a1626, side: THREE.BackSide })
    )
  );
  const softbox = (
    w: number,
    h: number,
    pos: [number, number, number],
    color: number,
    power: number
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      })
    );
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  softbox(9, 6, [-2, 9, 2], 0xffffff, 5);
  softbox(2.2, 13, [-9, 1, 3.5], 0xffffff, 9);
  softbox(1.6, 13, [9, 1, 1], 0x6bb8ff, 11);
  softbox(5, 2, [3, 3, 9.4], 0xdcecff, 2.2);
  softbox(12, 3, [0, -9, 0], 0x0a5fd0, 1.6);
  return room;
}

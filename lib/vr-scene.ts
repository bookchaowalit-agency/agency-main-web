// The three.js scene behind /vr. Loaded only on that page (dynamic import in components/vr-showroom.tsx),
// so three.js never ships with the rest of the site. Works in two modes:
//  - inline: a preview on the page; drag to look around, click / tap a button;
//  - immersive-vr (Meta Quest Browser, any WebXR headset): point a controller or pinch at a button.
//  - immersive-ar (Android Chrome, Quest 3 passthrough): the same cards float in the room; tap or point.
// A press never pays inside the headset: the caller ends the VR session first, then opens the Stripe page.
// Needs WebGL and WebXR, so it is excluded from Vitest coverage and checked in a browser (README "VR showroom").
import * as THREE from 'three';
import { actionAt, drawPanel, PANEL_M, PANEL_PX, showroomLayout, type PanelContext, type VrPanel } from './vr.ts';

type PanelMesh = { panel: VrPanel; mesh: THREE.Mesh; ctx: CanvasRenderingContext2D; texture: THREE.CanvasTexture; hovered: number };

export type XrMode = 'immersive-vr' | 'immersive-ar';

export type Showroom = {
  /** immersive-ar (Android Chrome, Quest passthrough) shows the cards over the camera view, no room. */
  enterVr(mode?: XrMode): Promise<void>;
  endVr(): Promise<void>;
  dispose(): void;
};

export function startShowroom(
  canvas: HTMLCanvasElement,
  panels: readonly VrPanel[],
  options: { fontFamily: string; onSelect: (action: { url: string }) => void },
): Showroom {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.xr.enabled = true;

  const scene = new THREE.Scene();
  const backdrop = new THREE.Color('#1d1d1f');
  scene.background = backdrop;
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 50);
  camera.rotation.order = 'YXZ';
  // The page preview stands a little behind the headset spot so the whole arc fits a flat screen; in VR
  // the headset pose replaces this.
  // The flat preview renders only when something changed (camera, hover, size); VR renders every frame.
  let dirty = true;
  const resetPreview = () => {
    dirty = true;
    camera.position.set(0, 1.6, 1.2);
    camera.rotation.set(0, 0, 0);
  };
  resetPreview();

  const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshBasicMaterial({ color: '#2c2c2e' }));
  floorMesh.rotation.x = -Math.PI / 2;
  // Everything but the controllers sits in `world`, which drops 1.6 m when the headset only offers a
  // 'local' (eye-level) reference space instead of 'local-floor'.
  const world = new THREE.Group();
  scene.add(world);
  world.add(floorMesh);
  const grid = new THREE.PolarGridHelper(6, 12, 6, 48, '#3a3a3c', '#3a3a3c');
  grid.position.y = 0.001;
  world.add(grid);

  const meshes: PanelMesh[] = showroomLayout(panels).map((place, i) => {
    const panel = panels[i];
    const surface = document.createElement('canvas');
    surface.width = PANEL_PX.width;
    surface.height = PANEL_PX.height;
    const ctx = surface.getContext('2d');
    if (!ctx) throw new Error('2d canvas unavailable');
    drawPanel(ctx as PanelContext, panel, options.fontFamily, -1);
    const texture = new THREE.CanvasTexture(surface);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_M.width, PANEL_M.height), new THREE.MeshBasicMaterial({ map: texture }));
    mesh.position.set(place.x, place.y, place.z);
    mesh.rotation.y = place.rotationY;
    world.add(mesh);
    return { panel, mesh, ctx, texture, hovered: -1 };
  });
  const targets = meshes.map((m) => m.mesh);

  const raycaster = new THREE.Raycaster();
  function hit(): { item: PanelMesh; action: number } | null {
    const [first] = raycaster.intersectObjects(targets, false);
    if (!first?.uv) return null;
    const item = meshes.find((m) => m.mesh === first.object);
    if (!item) return null;
    return { item, action: actionAt(item.panel, first.uv) };
  }
  // Each pointer (mouse, controller 0, controller 1) remembers what it hovers; a panel lights the
  // button any pointer is on.
  const hovers = new Map<string, { item: PanelMesh; action: number } | null>();
  function setHover(pointer: string, value: { item: PanelMesh; action: number } | null) {
    hovers.set(pointer, value && value.action >= 0 ? value : null);
    for (const item of meshes) {
      const lit = [...hovers.values()].find((h) => h?.item === item)?.action ?? -1;
      if (lit !== item.hovered) {
        item.hovered = lit;
        drawPanel(item.ctx as PanelContext, item.panel, options.fontFamily, lit);
        item.texture.needsUpdate = true;
        dirty = true;
      }
    }
  }
  function press(value: { item: PanelMesh; action: number } | null) {
    if (!value || value.action < 0) return;
    options.onSelect({ url: value.item.panel.actions[value.action].url });
  }

  // Controllers: a thin ray from each target-ray space; "select" fires on trigger or pinch.
  const rayGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
  const rotation = new THREE.Matrix4();
  const controllers = [0, 1].map((index) => {
    const controller = renderer.xr.getController(index);
    const line = new THREE.Line(rayGeometry, new THREE.LineBasicMaterial({ color: '#f5f5f7' }));
    line.scale.z = 4;
    controller.add(line);
    controller.addEventListener('select', () => press(aim(controller)));
    scene.add(controller);
    return controller;
  });
  function aim(controller: THREE.Object3D) {
    // 'select' fires after three.js has moved the controller but before the frame's world matrices are
    // recomputed, so refresh them; a controller without a current pose (visible=false) aims at nothing.
    if (!controller.visible) return null;
    controller.updateMatrixWorld(true);
    rotation.identity().extractRotation(controller.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(rotation);
    return hit();
  }

  // Inline preview: drag to turn (touch: sideways only, vertical swipes scroll the page), click / tap without dragging to press.
  const pointer = new THREE.Vector2();
  let drag: { x: number; y: number; yaw: number; pitch: number; moved: boolean } | null = null;
  function aimPointer(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    return hit();
  }
  const onDown = (event: PointerEvent) => {
    if (event.button !== 0) return; // primary button or touch only
    drag = { x: event.clientX, y: event.clientY, yaw: camera.rotation.y, pitch: camera.rotation.x, moved: false };
    canvas.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    if (drag) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
      if (drag.moved) {
        camera.rotation.y = drag.yaw + dx * 0.005;
        camera.rotation.x = Math.max(-0.8, Math.min(0.8, drag.pitch + dy * 0.005));
        dirty = true;
      }
    }
    const value = aimPointer(event);
    setHover('mouse', value);
    canvas.style.cursor = value && value.action >= 0 ? 'pointer' : 'grab';
  };
  const onUp = (event: PointerEvent) => {
    if (!drag) return; // the press did not start here with the primary button
    const wasDrag = drag.moved;
    drag = null;
    if (!wasDrag) press(aimPointer(event));
  };
  // Touch: the canvas allows vertical page scroll (touch-action: pan-y), which cancels the drag.
  const onCancel = () => {
    drag = null;
  };
  const onLeave = () => setHover('mouse', null);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointercancel', onCancel);

  function resize() {
    if (renderer.xr.isPresenting) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Narrow (phone) previews pull back a little so a whole row of panels fits.
    camera.fov = camera.aspect < 1 ? 90 : 60;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  renderer.setAnimationLoop(() => {
    if (renderer.xr.isPresenting) {
      controllers.forEach((c, i) => setHover(`xr${i}`, aim(c)));
    } else if (!dirty) {
      return;
    }
    dirty = false;
    renderer.render(scene, camera);
  });
  let disposed = false;

  return {
    async enterVr(mode: XrMode = 'immersive-vr') {
      // One request (a second one would no longer have the button press's user activation): floor-level
      // tracking is optional, and a device that cannot give it gets eye-level 'local' with the room lowered.
      const session = await navigator.xr!.requestSession(mode, { optionalFeatures: ['local-floor', 'hand-tracking'] });
      let floor = true;
      try {
        await session.requestReferenceSpace('local-floor');
      } catch {
        floor = false;
      }
      // The visitor may have left the page while the permission prompt was open: close the late session.
      if (disposed) {
        await session.end().catch(() => {});
        return;
      }
      renderer.xr.setReferenceSpaceType(floor ? 'local-floor' : 'local');
      world.position.y = floor ? 0 : -1.6;
      // AR keeps the real room: no backdrop, floor or grid, only the cards.
      const ar = mode === 'immersive-ar';
      scene.background = ar ? null : backdrop;
      floorMesh.visible = !ar;
      grid.visible = !ar;
      session.addEventListener('end', () => {
        hovers.delete('xr0');
        hovers.delete('xr1');
        setHover('mouse', null);
        world.position.y = 0;
        scene.background = backdrop;
        floorMesh.visible = true;
        grid.visible = true;
        resetPreview();
        resize();
      });
      try {
        await renderer.xr.setSession(session);
      } catch (error) {
        await session.end().catch(() => {});
        throw error;
      }
    },
    async endVr() {
      await renderer.xr.getSession()?.end();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointercancel', onCancel);
      renderer.setAnimationLoop(null);
      void renderer.xr.getSession()?.end();
      for (const item of meshes) {
        item.texture.dispose();
        item.mesh.geometry.dispose();
        (item.mesh.material as THREE.Material).dispose();
      }
      renderer.dispose();
    },
  };
}

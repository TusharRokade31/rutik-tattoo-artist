import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TattooMachine } from './TattooMachine.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Generates a high-contrast dark luxury studio light-tent environment map
 * so cast iron, copper windings, brass hardware, and stainless steel catch
 * crisp, realistic softbox highlights without muddy gray wash.
 */
function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x050506);

  const addSoftbox = (color, intensity, pos, scale, rotY = 0, rotX = 0) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    panel.position.set(...pos);
    panel.scale.set(...scale);
    panel.rotation.set(rotX, rotY, 0);
    envScene.add(panel);
  };

  // Overhead warm gallery strip
  addSoftbox('#fff4e4', 3.4, [0, 8, 1], [10, 4, 1], 0, Math.PI / 2);
  // Left warm copper rim strip
  addSoftbox('#f0b673', 4.2, [-8, 2, -2], [4, 9, 1], Math.PI / 2, 0);
  // Right cool daylight specular strip
  addSoftbox('#d8e6f8', 3.2, [8, 3, 2], [4.5, 8, 1], -Math.PI / 2, 0);
  // Subtle rear edge highlight
  addSoftbox('#ffffff', 2.4, [0, 2, -9], [8, 4, 1], 0, 0);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt;
}

/**
 * Orchestrates the Three.js studio stage and smooth GSAP ScrollTrigger camera/object
 * choreography across the single-page portfolio.
 */
export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.dragOffset = { rotX: 0, rotY: 0, targetRotX: 0, targetRotY: 0 };
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };

    this.pose = {
      posX: 1.55,
      posY: 0.12,
      posZ: 0,
      rotX: 0.16,
      rotY: -0.68,
      rotZ: -0.14,
      scale: 0.96,
      camZ: 7.2,
      camY: 0.25,
    };

    this._initRenderer();
    this._initScene();
    this._initEvents();

    this.animate = this.animate.bind(this);
    this.rafId = requestAnimationFrame(this.animate);
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  _initScene() {
    this.scene = new THREE.Scene();

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 60);
    this.camera.position.set(0, 0.25, 7.2);

    this.envRT = buildStudioEnvironment(this.renderer);
    this.scene.environment = this.envRT.texture;

    const ambient = new THREE.AmbientLight(0x1f1b18, 0.65);
    this.scene.add(ambient);

    this.keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    this.keyLight.position.set(4.5, 6.2, 5.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.keyLight);

    this.copperRim = new THREE.SpotLight(0xd99b52, 3.2, 24, Math.PI / 4, 0.65, 1);
    this.copperRim.position.set(-5.8, 3.0, -3.5);
    this.scene.add(this.copperRim);

    this.fillRim = new THREE.SpotLight(0xcbd9eb, 2.0, 22, Math.PI / 4, 0.7, 1);
    this.fillRim.position.set(5.4, -2.0, -3.8);
    this.scene.add(this.fillRim);

    this.machine = new TattooMachine();
    this.scene.add(this.machine.root);

    if (window.innerWidth < 900) {
      this.pose.posX = 0;
      this.pose.posY = -0.35;
      this.pose.scale = 0.76;
      this.pose.camZ = 8.4;
    }
  }

  _initEvents() {
    this._onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._onResize);

    this._onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.mouse.targetX = nx;
      this.mouse.targetY = ny;

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.dragOffset.targetRotY += dx * 0.0075;
        this.dragOffset.targetRotX = THREE.MathUtils.clamp(
          this.dragOffset.targetRotX + dy * 0.0055,
          -0.85,
          0.85
        );
        this.lastPointer = { x: e.clientX, y: e.clientY };
      }
    };
    window.addEventListener('pointermove', this._onPointerMove);

    this._onPointerUp = () => {
      this.isDragging = false;
    };
    window.addEventListener('pointerup', this._onPointerUp);
  }

  bindInteractiveDrag(hitElement) {
    if (!hitElement) return;
    hitElement.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });
  }

  setupScrollChoreography() {
    const isMobile = window.innerWidth < 900;

    // Hero -> Artistry: glides left & reveals coil & brass side profile
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '#artistry',
          start: 'top bottom',
          end: 'center center',
          scrub: 1.4,
        },
      })
      .to(this.pose, {
        posX: isMobile ? 0 : -1.75,
        posY: 0.05,
        rotX: 0.2,
        rotY: 0.65,
        rotZ: 0.08,
        scale: isMobile ? 0.68 : 0.88,
        camZ: 7.7,
        ease: 'none',
      });

    // Artistry -> Portfolio: recedes quietly to upper-right backdrop
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '#portfolio',
          start: 'top bottom',
          end: 'center center',
          scrub: 1.5,
        },
      })
      .to(this.pose, {
        posX: isMobile ? 0 : 2.25,
        posY: 0.3,
        rotX: -0.14,
        rotY: -1.1,
        rotZ: -0.22,
        scale: isMobile ? 0.58 : 0.74,
        camZ: 8.6,
        ease: 'none',
      });

    // Portfolio -> Reels: tall vertical framing on left flank
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '#reels',
          start: 'top bottom',
          end: 'center center',
          scrub: 1.4,
        },
      })
      .to(this.pose, {
        posX: isMobile ? 0 : -2.3,
        posY: -0.1,
        rotX: 0.1,
        rotY: Math.PI * 0.45,
        rotZ: -0.06,
        scale: isMobile ? 0.58 : 0.76,
        camZ: 8.4,
        ease: 'none',
      });

    // Reels -> Reviews: poised warm gallery silhouette
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '#reviews',
          start: 'top bottom',
          end: 'center center',
          scrub: 1.4,
        },
      })
      .to(this.pose, {
        posX: isMobile ? 0 : 2.0,
        posY: 0.15,
        rotX: 0.25,
        rotY: Math.PI * 1.15,
        rotZ: 0.14,
        scale: isMobile ? 0.56 : 0.72,
        camZ: 8.8,
        ease: 'none',
      });

    // Reviews -> Booking: heroic 3/4 portrait beside Kamothe studio info
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '#booking',
          start: 'top bottom',
          end: 'center center',
          scrub: 1.3,
        },
      })
      .to(this.pose, {
        posX: isMobile ? 0 : -1.75,
        posY: 0.15,
        rotX: 0.16,
        rotY: Math.PI * 1.8,
        rotZ: -0.1,
        scale: isMobile ? 0.68 : 0.9,
        camZ: 7.4,
        ease: 'none',
      });
  }

  animate() {
    this.rafId = requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;
    this.dragOffset.rotX += (this.dragOffset.targetRotX - this.dragOffset.rotX) * 0.08;
    this.dragOffset.rotY += (this.dragOffset.targetRotY - this.dragOffset.rotY) * 0.08;

    const floatY = Math.sin(elapsed * 1.15) * 0.06;
    const floatRotZ = Math.cos(elapsed * 0.85) * 0.02;

    this.machine.root.position.set(this.pose.posX, this.pose.posY + floatY, this.pose.posZ);
    this.machine.root.rotation.set(
      this.pose.rotX + this.mouse.y * 0.1 + this.dragOffset.rotX,
      this.pose.rotY + this.mouse.x * 0.18 + this.dragOffset.rotY,
      this.pose.rotZ + floatRotZ
    );
    this.machine.root.scale.setScalar(this.pose.scale);
    this.machine.update(delta);

    this.camera.position.z = this.pose.camZ;
    this.camera.position.y = this.pose.camY + this.mouse.y * 0.12;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.envRT?.dispose();
    this.renderer.dispose();
  }
}

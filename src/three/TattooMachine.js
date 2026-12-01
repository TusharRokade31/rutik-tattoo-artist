import * as THREE from 'three';
import {
  createBraidedCordTexture,
  createCastIronTextures,
  createCopperCoilTextures,
  createKnurledGripTextures,
} from './proceduralTextures.js';

/**
 * Precision procedural Three.js Dual-Coil Tattoo Machine modeled for luxury
 * studio product realism: sculpted cutaway cast frame, physical clearcoated
 * copper windings, curved leaf springs, lathe-threaded brass contact screw,
 * diamond-knurled ergonomic grip, and 7RL needle assembly.
 */
export class TattooMachine {
  constructor() {
    this.root = new THREE.Group();
    this.machinePivot = new THREE.Group();
    this.root.add(this.machinePivot);

    this.frameGroup = new THREE.Group();
    this.coilsGroup = new THREE.Group();
    this.contactGroup = new THREE.Group();
    this.armatureGroup = new THREE.Group();
    this.tubeGroup = new THREE.Group();
    this.needleGroup = new THREE.Group();
    this.cordGroup = new THREE.Group();

    this.machinePivot.add(
      this.frameGroup,
      this.coilsGroup,
      this.contactGroup,
      this.armatureGroup,
      this.tubeGroup,
      this.needleGroup,
      this.cordGroup
    );

    this.isRunning = false;
    this.buzzPhase = 0;

    this._initMaterials();
    this._buildFrame();
    this._buildCoilsAndCapacitor();
    this._buildContactAndBindingPosts();
    this._buildArmatureAndSprings();
    this._buildTubeAndKnurledGrip();
    this._buildNeedleAndRubberBand();
    this._buildClipCord();
  }

  _initMaterials() {
    const castTex = createCastIronTextures();
    const copperTex = createCopperCoilTextures();
    const knurlTex = createKnurledGripTextures(14, 7);
    const fineKnurlTex = createKnurledGripTextures(18, 4);
    const cordTex = createBraidedCordTexture();

    this.mats = {
      // Forged blackened oxide iron frame
      castIron: new THREE.MeshPhysicalMaterial({
        color: 0x161619,
        metalness: 0.86,
        roughness: 0.36,
        bumpMap: castTex.bumpMap,
        bumpScale: 0.008,
        roughnessMap: castTex.roughnessMap,
        clearcoat: 0.25,
        clearcoatRoughness: 0.45,
      }),
      // Mirror-turned surgical stainless steel
      polishedSteel: new THREE.MeshPhysicalMaterial({
        color: 0xd8dce3,
        metalness: 0.98,
        roughness: 0.12,
        clearcoat: 0.4,
        clearcoatRoughness: 0.1,
      }),
      // Brushed gunmetal steel for cores & yoke
      brushedSteel: new THREE.MeshStandardMaterial({
        color: 0x3b3f47,
        metalness: 0.92,
        roughness: 0.28,
      }),
      // Tempered blue-steel leaf springs
      bluedSpring: new THREE.MeshPhysicalMaterial({
        color: 0x202e42,
        metalness: 0.92,
        roughness: 0.18,
        clearcoat: 0.35,
      }),
      // Turned burnished brass hardware
      brass: new THREE.MeshPhysicalMaterial({
        color: 0xcfa05f,
        metalness: 0.94,
        roughness: 0.22,
        clearcoat: 0.25,
      }),
      // Diamond-knurled brass wheels
      knurledBrass: new THREE.MeshStandardMaterial({
        color: 0xcfa05f,
        metalness: 0.93,
        roughness: 0.32,
        bumpMap: fineKnurlTex.bumpMap,
        bumpScale: 0.022,
        roughnessMap: fineKnurlTex.roughnessMap,
      }),
      // Anodized dark titanium diamond-knurled grip
      knurledGrip: new THREE.MeshPhysicalMaterial({
        color: 0x202126,
        metalness: 0.88,
        roughness: 0.32,
        bumpMap: knurlTex.bumpMap,
        bumpScale: 0.028,
        roughnessMap: knurlTex.roughnessMap,
        clearcoat: 0.18,
      }),
      // Enameled copper wire coil mass with realistic lacquer sheen
      copperCoil: new THREE.MeshPhysicalMaterial({
        map: copperTex.map,
        bumpMap: copperTex.bumpMap,
        bumpScale: 0.032,
        roughnessMap: copperTex.roughnessMap,
        metalness: 0.9,
        roughness: 0.24,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
      }),
      // Matte oiled black leather coil sleeve
      leatherWrap: new THREE.MeshStandardMaterial({
        color: 0x111012,
        metalness: 0.08,
        roughness: 0.72,
      }),
      silverContact: new THREE.MeshStandardMaterial({
        color: 0xf7f9fc,
        metalness: 0.99,
        roughness: 0.08,
      }),
      fiberInsulator: new THREE.MeshStandardMaterial({
        color: 0x5d1d15,
        metalness: 0.05,
        roughness: 0.75,
      }),
      rubber: new THREE.MeshStandardMaterial({
        color: 0x0e0e10,
        metalness: 0.04,
        roughness: 0.86,
      }),
      latexBand: new THREE.MeshStandardMaterial({
        color: 0xb67a3c,
        metalness: 0.02,
        roughness: 0.74,
      }),
      capacitorBody: new THREE.MeshPhysicalMaterial({
        color: 0x121622,
        metalness: 0.25,
        roughness: 0.32,
        clearcoat: 0.4,
      }),
      braidedCord: new THREE.MeshStandardMaterial({
        map: cordTex,
        metalness: 0.12,
        roughness: 0.78,
      }),
    };
  }

  _makeSocketScrew(radius = 0.075, height = 0.07, mat = this.mats.brass) {
    const group = new THREE.Group();
    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 0.96, height, 24),
      mat
    );
    group.add(head);

    const bevelRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.9, 0.008, 8, 24),
      mat
    );
    bevelRing.rotation.x = Math.PI / 2;
    bevelRing.position.y = height * 0.45;
    group.add(bevelRing);

    const recess = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, height * 0.4, 6),
      this.mats.rubber
    );
    recess.position.y = height * 0.38;
    group.add(recess);
    return group;
  }

  _buildFrame() {
    // Sculpted custom cutaway iron chassis (profile in Z-Y plane)
    const shape = new THREE.Shape();
    shape.moveTo(-2.22, -0.66);
    shape.lineTo(1.74, -0.66);
    shape.quadraticCurveTo(2.04, -0.66, 2.08, -0.34);
    shape.lineTo(2.08, 0.04);
    shape.quadraticCurveTo(2.08, 0.26, 2.34, 0.26);
    shape.lineTo(2.58, 0.26);
    shape.lineTo(2.58, 0.74);
    shape.lineTo(2.06, 0.74);
    // Graceful front gooseneck curve up to contact boss
    shape.bezierCurveTo(1.92, 1.38, 1.72, 1.98, 1.36, 2.18);
    shape.quadraticCurveTo(1.16, 2.24, 0.96, 2.14);
    shape.bezierCurveTo(1.18, 1.82, 1.44, 1.32, 1.48, 0.56);
    shape.quadraticCurveTo(1.48, -0.3, 1.14, -0.35);
    shape.lineTo(-1.72, -0.35);
    // Rear spine curving smoothly up to saddle
    shape.quadraticCurveTo(-1.94, -0.3, -1.9, 0.36);
    shape.lineTo(-1.78, 1.35);
    shape.quadraticCurveTo(-1.98, 1.42, -2.18, 1.35);
    shape.lineTo(-2.34, 0.22);
    shape.quadraticCurveTo(-2.4, -0.66, -2.22, -0.66);

    // Classic drilled circular lightening holes along rear upright
    [-0.02, 0.42, 0.86].forEach((hy, idx) => {
      const hole = new THREE.Path();
      hole.absarc(-2.06 + idx * 0.02, hy, 0.105, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    });

    const frameGeom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.048,
      bevelSize: 0.042,
      bevelSegments: 5,
      curveSegments: 36,
    });
    frameGeom.rotateY(Math.PI / 2);
    frameGeom.translate(-0.18, 0, 0);

    const frameMesh = new THREE.Mesh(frameGeom, this.mats.castIron);
    frameMesh.castShadow = true;
    frameMesh.receiveShadow = true;
    this.frameGroup.add(frameMesh);

    // Rear spring saddle block
    const saddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.13, 0.54),
      this.mats.brushedSteel
    );
    saddle.position.set(0, 1.38, -1.96);
    saddle.castShadow = true;
    this.frameGroup.add(saddle);

    // Split-collar front tube vise with machined chamfers
    const viseGroup = new THREE.Group();
    viseGroup.position.set(0, 0.48, 2.38);
    viseGroup.rotation.x = 0.09;

    const viseProfile = [
      new THREE.Vector2(0.18, -0.3),
      new THREE.Vector2(0.32, -0.3),
      new THREE.Vector2(0.34, -0.24),
      new THREE.Vector2(0.34, 0.24),
      new THREE.Vector2(0.32, 0.3),
      new THREE.Vector2(0.18, 0.3),
    ];
    const viseCollar = new THREE.Mesh(
      new THREE.LatheGeometry(viseProfile, 32),
      this.mats.castIron
    );
    viseCollar.castShadow = true;
    viseGroup.add(viseCollar);

    // Vise clamp slit & wing thumbscrew
    const screwStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.44, 18),
      this.mats.polishedSteel
    );
    screwStem.rotation.z = Math.PI / 2;
    screwStem.position.set(0.36, 0, 0);
    viseGroup.add(screwStem);

    const thumbHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.165, 0.11, 28),
      this.mats.knurledBrass
    );
    thumbHead.rotation.z = Math.PI / 2;
    thumbHead.position.set(0.56, 0, 0);
    thumbHead.castShadow = true;
    viseGroup.add(thumbHead);

    // Brass clamp washer
    const clampWasher = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.025, 24),
      this.mats.brass
    );
    clampWasher.rotation.z = Math.PI / 2;
    clampWasher.position.set(0.34, 0, 0);
    viseGroup.add(clampWasher);

    this.frameGroup.add(viseGroup);

    // Bottom coil mounting bolts
    [0.95, -0.58].forEach((zPos) => {
      const bolt = this._makeSocketScrew(0.1, 0.085, this.mats.brass);
      bolt.rotation.x = Math.PI;
      bolt.position.set(0, -0.74, zPos);
      this.frameGroup.add(bolt);
    });
  }

  _buildSingleCoil(zPos) {
    const coil = new THREE.Group();
    coil.position.set(0, 0.44, zPos);

    // Solid iron magnetic core protruding slightly above top brass flange
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205, 0.205, 1.62, 28),
      this.mats.brushedSteel
    );
    core.position.y = 0.05;
    core.castShadow = true;
    coil.add(core);

    // Top & bottom beveled brass washers + red-brown vulcanized fiber spacers
    [0.72, -0.72].forEach((yW) => {
      const washer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 0.052, 36),
        this.mats.brass
      );
      washer.position.y = yW;
      washer.castShadow = true;
      coil.add(washer);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.555, 0.015, 10, 36),
        this.mats.brass
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = yW;
      coil.add(rim);

      const insulator = new THREE.Mesh(
        new THREE.CylinderGeometry(0.53, 0.53, 0.028, 36),
        this.mats.fiberInsulator
      );
      insulator.position.y = yW > 0 ? yW - 0.038 : yW + 0.038;
      coil.add(insulator);
    });

    // Clearcoated copper wire coil mass
    const windings = new THREE.Mesh(
      new THREE.CylinderGeometry(0.505, 0.505, 1.32, 42),
      this.mats.copperCoil
    );
    windings.castShadow = true;
    windings.receiveShadow = true;
    coil.add(windings);

    // Clean matte leather middle sleeve with subtle gold trim rings
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.514, 0.514, 0.68, 42, 1, true),
      this.mats.leatherWrap
    );
    coil.add(band);

    [-0.33, 0.33].forEach((yTrim) => {
      const trim = new THREE.Mesh(
        new THREE.TorusGeometry(0.515, 0.01, 8, 42),
        this.mats.brass
      );
      trim.rotation.x = Math.PI / 2;
      trim.position.y = yTrim;
      coil.add(trim);
    });

    return coil;
  }

  _buildCoilsAndCapacitor() {
    this.frontCoil = this._buildSingleCoil(0.95);
    this.rearCoil = this._buildSingleCoil(-0.58);
    this.coilsGroup.add(this.frontCoil, this.rearCoil);

    // Steel bottom magnetic yoke linking both coils
    const yoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.08, 2.26),
      this.mats.brushedSteel
    );
    yoke.position.set(0, -0.33, 0.18);
    this.coilsGroup.add(yoke);

    // 47uF Capacitor nestled cleanly beside rear coil
    const capGroup = new THREE.Group();
    capGroup.position.set(0.46, 0.04, -1.24);
    capGroup.rotation.x = 0.22;

    const capBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.56, 28),
      this.mats.capacitorBody
    );
    capBody.castShadow = true;
    capGroup.add(capBody);

    const capTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.168, 0.168, 0.028, 28),
      this.mats.polishedSteel
    );
    capTop.position.y = 0.285;
    capGroup.add(capTop);

    const capStripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.178, 0.178, 0.52, 28, 1, true, 0, 0.45),
      this.mats.brass
    );
    capGroup.add(capStripe);

    const leadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.44, -0.22, -1.3),
      new THREE.Vector3(0.3, -0.3, -0.94),
      new THREE.Vector3(0.18, -0.25, -0.58),
    ]);
    const leadMesh = new THREE.Mesh(
      new THREE.TubeGeometry(leadCurve, 18, 0.018, 8, false),
      this.mats.polishedSteel
    );

    const bridgeLead = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, -0.26, -0.58),
      new THREE.Vector3(-0.35, -0.28, 0.18),
      new THREE.Vector3(-0.32, -0.26, 0.95),
    ]);
    const bridgeMesh = new THREE.Mesh(
      new THREE.TubeGeometry(bridgeLead, 18, 0.018, 8, false),
      this.mats.copperCoil
    );

    this.coilsGroup.add(capGroup, leadMesh, bridgeMesh);
  }

  _buildContactAndBindingPosts() {
    // Turned brass front binding post block on gooseneck top
    const postProfile = [
      new THREE.Vector2(0.0, -0.22),
      new THREE.Vector2(0.25, -0.22),
      new THREE.Vector2(0.25, 0.05),
      new THREE.Vector2(0.21, 0.16),
      new THREE.Vector2(0.21, 0.24),
      new THREE.Vector2(0.0, 0.24),
    ];
    const postBlock = new THREE.Mesh(
      new THREE.LatheGeometry(postProfile, 28),
      this.mats.brass
    );
    postBlock.position.set(0, 2.22, 1.14);
    postBlock.rotation.x = 0.34;
    postBlock.castShadow = true;
    this.contactGroup.add(postBlock);

    // Knurled locking collar nut
    const lockNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.265, 0.265, 0.11, 32),
      this.mats.knurledBrass
    );
    lockNut.position.set(0, 2.43, 1.21);
    lockNut.rotation.x = 0.34;
    this.contactGroup.add(lockNut);

    // Lathe-threaded brass contact screw with sharp V-threads & silver tip
    const screwGroup = new THREE.Group();
    screwGroup.position.set(0, 2.15, 1.11);
    screwGroup.rotation.x = 0.34;

    const threadPts = [new THREE.Vector2(0.0, -0.64), new THREE.Vector2(0.068, -0.64)];
    const steps = 26;
    for (let i = 0; i < steps; i++) {
      const y0 = -0.58 + (i / steps) * 1.14;
      const yMid = y0 + 0.5 / steps;
      const y1 = y0 + 1.14 / steps;
      threadPts.push(
        new THREE.Vector2(0.068, y0),
        new THREE.Vector2(0.095, yMid),
        new THREE.Vector2(0.068, y1)
      );
    }
    threadPts.push(new THREE.Vector2(0.0, 0.58));

    const threadedShaft = new THREE.Mesh(
      new THREE.LatheGeometry(threadPts, 24),
      this.mats.brass
    );
    screwGroup.add(threadedShaft);

    const screwCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.17, 28),
      this.mats.knurledBrass
    );
    screwCrown.position.y = 0.64;
    screwGroup.add(screwCrown);

    // Pure silver hemispherical contact point
    const silverTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 20, 16),
      this.mats.silverContact
    );
    silverTip.scale.set(1, 1.25, 1);
    silverTip.position.y = -0.68;
    screwGroup.add(silverTip);

    this.contactGroup.add(screwGroup);

    // Rear binding post + insulator ring
    const rearPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.48, 24),
      this.mats.brass
    );
    rearPost.rotation.x = Math.PI / 2;
    rearPost.position.set(0, -0.48, -2.42);
    this.contactGroup.add(rearPost);

    const rearInsulator = new THREE.Mesh(
      new THREE.CylinderGeometry(0.185, 0.185, 0.08, 24),
      this.mats.fiberInsulator
    );
    rearInsulator.rotation.x = Math.PI / 2;
    rearInsulator.position.set(0, -0.48, -2.32);
    this.contactGroup.add(rearInsulator);
  }

  _buildArmatureAndSprings() {
    this.armaturePivot = new THREE.Group();
    this.armaturePivot.position.set(0, 1.46, -1.96);
    this.armatureGroup.add(this.armaturePivot);

    // Rear spring clamping plate & two brass screws
    const clampPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.07, 0.42),
      this.mats.polishedSteel
    );
    clampPlate.position.set(0, 0.04, 0);
    this.armaturePivot.add(clampPlate);

    [-0.12, 0.12].forEach((xS) => {
      const s = this._makeSocketScrew(0.055, 0.06, this.mats.brass);
      s.position.set(xS, 0.09, 0);
      this.armaturePivot.add(s);
    });

    // Tempered curved blued rear spring
    const rearSpringShape = new THREE.Shape();
    rearSpringShape.moveTo(0, -0.015);
    rearSpringShape.quadraticCurveTo(0.7, 0.01, 1.48, -0.02);
    rearSpringShape.lineTo(1.48, 0.008);
    rearSpringShape.quadraticCurveTo(0.7, 0.038, 0, 0.015);
    rearSpringShape.closePath();

    const rSpringGeom = new THREE.ExtrudeGeometry(rearSpringShape, {
      depth: 0.36,
      bevelEnabled: false,
      curveSegments: 18,
    });
    rSpringGeom.rotateY(-Math.PI / 2);
    rSpringGeom.translate(0.18, 0, 0);
    this.armaturePivot.add(new THREE.Mesh(rSpringGeom, this.mats.bluedSpring));

    // Sculpted stepped Armature Bar (A-Bar) extruded profile
    const aBarShape = new THREE.Shape();
    aBarShape.moveTo(1.12, -0.22);
    aBarShape.lineTo(3.38, -0.22);
    aBarShape.quadraticCurveTo(3.52, -0.22, 3.54, -0.06);
    aBarShape.lineTo(3.54, 0.01);
    aBarShape.lineTo(2.45, 0.01);
    aBarShape.quadraticCurveTo(2.2, 0.02, 2.02, -0.02);
    aBarShape.lineTo(1.12, -0.02);
    aBarShape.closePath();

    const aBarGeom = new THREE.ExtrudeGeometry(aBarShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 16,
    });
    aBarGeom.rotateY(-Math.PI / 2);
    aBarGeom.translate(0.21, 0, 0);
    const aBarMesh = new THREE.Mesh(aBarGeom, this.mats.polishedSteel);
    aBarMesh.castShadow = true;
    this.armaturePivot.add(aBarMesh);

    // Front hammer cylinder & nipple pin
    const frontNose = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.145, 0.24, 24),
      this.mats.polishedSteel
    );
    frontNose.rotation.x = Math.PI / 2;
    frontNose.position.set(0, -0.11, 3.58);
    this.armaturePivot.add(frontNose);

    const frontPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.22, 18),
      this.mats.polishedSteel
    );
    frontPin.rotation.x = Math.PI / 2;
    frontPin.position.set(0, -0.11, 3.74);
    this.armaturePivot.add(frontPin);

    // Curved arched front spring kissing the silver contact screw tip
    const frontSpringShape = new THREE.Shape();
    frontSpringShape.moveTo(0, 0);
    frontSpringShape.lineTo(1.22, 0);
    frontSpringShape.quadraticCurveTo(1.4, 0.085, 1.56, 0.145);
    frontSpringShape.lineTo(1.56, 0.17);
    frontSpringShape.quadraticCurveTo(1.38, 0.11, 1.22, 0.024);
    frontSpringShape.lineTo(0, 0.024);
    frontSpringShape.closePath();

    const fSpringGeom = new THREE.ExtrudeGeometry(frontSpringShape, {
      depth: 0.3,
      bevelEnabled: false,
      curveSegments: 16,
    });
    fSpringGeom.rotateY(-Math.PI / 2);
    fSpringGeom.translate(0.15, 0.015, 1.48);
    this.armaturePivot.add(new THREE.Mesh(fSpringGeom, this.mats.bluedSpring));

    const fScrew = this._makeSocketScrew(0.06, 0.05, this.mats.brass);
    fScrew.position.set(0, 0.055, 1.66);
    this.armaturePivot.add(fScrew);
  }

  _buildTubeAndKnurledGrip() {
    this.tubeGroup.position.set(0, 0.48, 2.38);
    this.tubeGroup.rotation.x = 0.09;

    // Mirror stainless backstem tube
    const backstem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.155, 1.55, 28),
      this.mats.polishedSteel
    );
    backstem.position.y = -0.15;
    backstem.castShadow = true;
    this.tubeGroup.add(backstem);

    // Ergonomic sculpted diamond-knurled grip (LatheGeometry with palm swell & grooves)
    const gripProfile = [
      new THREE.Vector2(0.155, 0.0),
      new THREE.Vector2(0.36, -0.06),
      new THREE.Vector2(0.45, -0.14),
      new THREE.Vector2(0.45, -0.52),
      new THREE.Vector2(0.39, -0.6),
      new THREE.Vector2(0.44, -0.68),
      new THREE.Vector2(0.46, -0.95),
      new THREE.Vector2(0.43, -1.24),
      new THREE.Vector2(0.34, -1.42),
      new THREE.Vector2(0.21, -1.51),
      new THREE.Vector2(0.155, -1.54),
    ];
    const gripMesh = new THREE.Mesh(
      new THREE.LatheGeometry(gripProfile, 44),
      this.mats.knurledGrip
    );
    gripMesh.position.y = -0.45;
    gripMesh.castShadow = true;
    gripMesh.receiveShadow = true;
    this.tubeGroup.add(gripMesh);

    // Brass chamfered grip collar
    const brassRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.455, 0.455, 0.06, 40),
      this.mats.brass
    );
    brassRing.position.y = -0.56;
    this.tubeGroup.add(brassRing);

    // Dual Viton O-rings
    [-1.05, -1.87].forEach((yR) => {
      const oRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.405, 0.024, 12, 36),
        this.mats.rubber
      );
      oRing.rotation.x = Math.PI / 2;
      oRing.position.y = yR;
      this.tubeGroup.add(oRing);
    });

    // Tapered surgical steel needle tip
    const tipProfile = [
      new THREE.Vector2(0.175, 0.0),
      new THREE.Vector2(0.175, -0.22),
      new THREE.Vector2(0.12, -0.74),
      new THREE.Vector2(0.08, -1.06),
      new THREE.Vector2(0.044, -1.06),
      new THREE.Vector2(0.044, 0.0),
    ];
    const tipMesh = new THREE.Mesh(
      new THREE.LatheGeometry(tipProfile, 32),
      this.mats.polishedSteel
    );
    tipMesh.position.y = -1.96;
    tipMesh.castShadow = true;
    this.tubeGroup.add(tipMesh);
  }

  _buildNeedleAndRubberBand() {
    this.needleGroup.position.set(0, 0.48, 2.38);
    this.needleGroup.rotation.x = 0.09;

    this.needleMotionGroup = new THREE.Group();
    this.needleGroup.add(this.needleMotionGroup);

    // Rubber nipple grommet seated squarely onto armature front pin
    const grommet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.088, 0.14, 18),
      this.mats.rubber
    );
    grommet.rotation.x = Math.PI / 2;
    grommet.position.set(0, 0.87, -0.6);
    this.needleMotionGroup.add(grommet);

    // Stainless needle bar running through nozzle tip
    const barCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.87, -0.6),
      new THREE.Vector3(0, 0.81, -0.15),
      new THREE.Vector3(0, 0.62, 0),
      new THREE.Vector3(0, -3.05, 0),
    ]);
    const needleBar = new THREE.Mesh(
      new THREE.TubeGeometry(barCurve, 28, 0.025, 12, false),
      this.mats.polishedSteel
    );
    this.needleMotionGroup.add(needleBar);

    // 7RL soldered needle cluster protruding cleanly from tip
    const offsets = [
      [0, 0],
      [0.014, 0],
      [-0.014, 0],
      [0.007, 0.012],
      [-0.007, 0.012],
      [0.007, -0.012],
      [-0.007, -0.012],
    ];
    offsets.forEach(([ox, oz]) => {
      const needle = new THREE.Mesh(
        new THREE.ConeGeometry(0.0065, 0.34, 8),
        this.mats.silverContact
      );
      needle.rotation.x = Math.PI;
      needle.position.set(ox, -3.14, oz);
      this.needleMotionGroup.add(needle);
    });

    // Tension latex rubber band wrapping gooseneck & needle bar
    const bandCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.24, 0.32, -0.96),
        new THREE.Vector3(-0.34, 0.34, -0.32),
        new THREE.Vector3(0.0, 0.36, 0.04),
        new THREE.Vector3(0.34, 0.34, -0.32),
        new THREE.Vector3(0.24, 0.32, -0.96),
      ],
      true
    );
    const rubberBand = new THREE.Mesh(
      new THREE.TubeGeometry(bandCurve, 44, 0.022, 10, true),
      this.mats.latexBand
    );
    this.needleGroup.add(rubberBand);
  }

  _buildClipCord() {
    const jackBoot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.155, 0.4, 24),
      this.mats.rubber
    );
    jackBoot.rotation.x = Math.PI / 2 - 0.15;
    jackBoot.position.set(0, -0.52, -2.72);
    this.cordGroup.add(jackBoot);

    const brassCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.148, 0.148, 0.095, 24),
      this.mats.brass
    );
    brassCollar.rotation.x = Math.PI / 2 - 0.15;
    brassCollar.position.set(0, -0.5, -2.56);
    this.cordGroup.add(brassCollar);

    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.54, -2.86),
      new THREE.Vector3(-0.18, -0.85, -3.55),
      new THREE.Vector3(-0.46, -1.72, -4.15),
      new THREE.Vector3(-0.32, -3.15, -4.55),
      new THREE.Vector3(0.08, -4.85, -4.7),
    ]);
    const cordMesh = new THREE.Mesh(
      new THREE.TubeGeometry(cordCurve, 52, 0.072, 14, false),
      this.mats.braidedCord
    );
    cordMesh.castShadow = true;
    this.cordGroup.add(cordMesh);
  }

  update(delta) {
    if (!this.isRunning) return;
    this.buzzPhase += delta * 60;
    const stroke = Math.sin(this.buzzPhase);
    const strokePos = (stroke + 1) * 0.5;
    this.armaturePivot.rotation.x = stroke * 0.018;
    this.needleMotionGroup.position.y = -strokePos * 0.12;
  }
}

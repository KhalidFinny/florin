import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Slot } from "#/shared/domain/catalogue";

export type SceneTune = {
	exposure?: number;
	bloom?: number;
	height?: number;
	spread?: number;
	fov?: number;
	pad?: number;
	dist?: number;
	camY?: number;
	lookY?: number;
	yaw?: number;
	sway?: boolean;
	/** The composer floats the bunch; the hero keeps its vase and its ground shadow. */
	vase?: boolean;
	ground?: boolean;
};

type Ring = {
	n: number;
	r: number;
	len: number;
	cup: number;
	tilt: number;
	twist: number;
};

const RINGS: Record<string, Ring[]> = {
	rose: [
		{ n: 8, r: 0.95, len: 0.78, cup: 0.1, tilt: 0.55, twist: 0.5 },
		{ n: 8, r: 0.74, len: 0.72, cup: 0.18, tilt: 0.85, twist: -0.4 },
		{ n: 7, r: 0.5, len: 0.6, cup: 0.26, tilt: 1.15, twist: 0.7 },
		{ n: 5, r: 0.27, len: 0.44, cup: 0.34, tilt: 1.4, twist: -0.6 },
	],
	lily: [
		{ n: 6, r: 0.95, len: 1.02, cup: 0.14, tilt: 0.62, twist: 0.2 },
		{ n: 3, r: 0.42, len: 0.7, cup: 0.1, tilt: 1.05, twist: 0.9 },
	],
	gerbera: [
		{ n: 13, r: 1.0, len: 0.95, cup: 0.05, tilt: 1.45, twist: 0.15 },
		{ n: 11, r: 0.72, len: 0.66, cup: 0.06, tilt: 1.55, twist: -0.2 },
	],
	carnation: [
		{ n: 9, r: 0.9, len: 0.52, cup: 0.16, tilt: 1.0, twist: 0.4 },
		{ n: 8, r: 0.62, len: 0.46, cup: 0.24, tilt: 1.3, twist: -0.5 },
		{ n: 6, r: 0.34, len: 0.34, cup: 0.3, tilt: 1.55, twist: 0.6 },
	],
};

const SPECIES_RADIUS: Record<string, number> = {
	lily: 0.29,
	gerbera: 0.275,
	rose: 0.26,
	carnation: 0.26,
};

const surface = (hex: string, roughness: number) =>
	new THREE.MeshPhysicalMaterial({
		color: new THREE.Color(hex),
		roughness,
		metalness: 0,
		side: THREE.DoubleSide,
	});

function petalGeometry(
	len: number,
	width: number,
	cup: number,
): THREE.PlaneGeometry {
	const geometry = new THREE.PlaneGeometry(width, len, 3, 6);
	const position = geometry.attributes.position;

	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const y = position.getY(i);
		const t = (y + len / 2) / len;
		position.setZ(i, Math.sin(t * Math.PI * 0.9) * cup);
		position.setX(i, x * (0.35 + Math.sin(t * Math.PI) * 0.85));
		position.setY(i, y + cup * 0.12 * t);
	}

	geometry.computeVertexNormals();
	return geometry;
}

function leafGeometry(len: number, width: number): THREE.PlaneGeometry {
	const geometry = new THREE.PlaneGeometry(width, len, 4, 10);
	const position = geometry.attributes.position;

	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const y = position.getY(i);
		const t = (y + len / 2) / len;
		position.setZ(i, Math.sin(t * Math.PI) * width * 0.55 + (1 - t) * 0.02);
		position.setX(i, x * (0.25 + Math.sin(t * Math.PI) * 0.95));
	}

	geometry.computeVertexNormals();
	return geometry;
}

function makeVase(): THREE.Mesh {
	const profile: [number, number][] = [
		[0, 0],
		[0.3, 0],
		[0.36, 0.045],
		[0.38, 0.14],
		[0.37, 0.34],
		[0.33, 0.62],
		[0.31, 0.92],
		[0.32, 1.16],
		[0.36, 1.38],
		[0.375, 1.45],
		[0.35, 1.5],
	];
	const points = profile.map(
		([r, y]) => new THREE.Vector2(r, (y * 1.05) / 1.5),
	);
	const glass = new THREE.MeshPhysicalMaterial({
		color: new THREE.Color("#cfe0d2"),
		roughness: 0.08,
		metalness: 0,
		transmission: 0.72,
		thickness: 0.22,
		ior: 1.45,
		transparent: true,
		opacity: 0.55,
		clearcoat: 1,
		clearcoatRoughness: 0.08,
		side: THREE.DoubleSide,
	});
	const mesh = new THREE.Mesh(new THREE.LatheGeometry(points, 64), glass);
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	return mesh;
}

function makeBloom(slot: Slot, radius: number): THREE.Group {
	const bloom = new THREE.Group();
	const petalMaterial = new THREE.MeshPhysicalMaterial({
		color: new THREE.Color(slot.color),
		roughness: 0.55,
		metalness: 0,
		sheen: 0.6,
		sheenRoughness: 0.5,
		clearcoat: 0.15,
		clearcoatRoughness: 0.6,
		side: THREE.DoubleSide,
	});

	for (const [index, ring] of (RINGS[slot.speciesId] ?? RINGS.rose).entries()) {
		for (let i = 0; i < ring.n; i++) {
			const angle = (i / ring.n) * Math.PI * 2 + index * 0.9;
			const petal = new THREE.Mesh(
				petalGeometry(
					radius * ring.len,
					radius * ring.len * 0.48,
					radius * ring.cup,
				),
				petalMaterial,
			);
			const radial = radius * ring.r;
			petal.position.set(
				Math.cos(angle) * radial * 0.55,
				radial * 0.42,
				Math.sin(angle) * radial * 0.55,
			);
			petal.rotation.set(0, -angle, 0);
			petal.rotateX(-ring.tilt + 0.35);
			bloom.add(petal);
		}
	}

	if (slot.speciesId === "gerbera") {
		const disc = new THREE.Mesh(
			new THREE.SphereGeometry(radius * 0.34, 24, 16),
			surface("#3a2318", 0.95),
		);
		disc.scale.y = 0.35;
		disc.position.y = radius * 0.16;
		bloom.add(disc);
	}

	if (slot.speciesId === "lily") {
		for (let i = 0; i < 5; i++) {
			const stamen = new THREE.Mesh(
				new THREE.CylinderGeometry(0.004, 0.004, radius * 0.6, 5),
				surface("#e8dcb8", 0.9),
			);
			stamen.position.set(
				Math.cos(i) * radius * 0.12,
				radius * 0.24,
				Math.sin(i) * radius * 0.12,
			);
			stamen.rotation.z = Math.cos(i) * 0.4;
			bloom.add(stamen);

			const anther = new THREE.Mesh(
				new THREE.SphereGeometry(0.018, 8, 8),
				surface("#8a5a2a", 0.9),
			);
			anther.position.set(
				Math.cos(i) * radius * 0.24,
				radius * 0.44,
				Math.sin(i) * radius * 0.24,
			);
			bloom.add(anther);
		}
	}

	if (slot.speciesId === "rose" || slot.speciesId === "carnation") {
		const core = new THREE.Mesh(
			new THREE.SphereGeometry(radius * 0.2, 16, 12),
			surface(slot.color, 0.7),
		);
		core.position.y = radius * 0.42;
		bloom.add(core);
	}

	return bloom;
}

/** One stem in the bunch. Its group sits at the base, so tilting the group bends the stalk. */
type Stem = {
	group: THREE.Group;
	key: string;
	/** Outward direction from the bunch axis, used for centrifugal lean. */
	lean: THREE.Vector2;
	swing: THREE.Vector2;
	vel: THREE.Vector2;
	born: number;
	phase: number;
	/** Rest height of the base, so growth can lift the stem without drifting. */
	baseY: number;
};

// Restoring force per radian of tilt, and the damping that goes with it. Small numbers
// because the step is a lean angle, not a translation: a stem bends a few degrees, not metres.
const STEM_K = 26;
const STEM_C = 2 * 0.28 * Math.sqrt(STEM_K);
const STEM_MAX = 0.055;
const WIND = 0.55;
const GROW_SECONDS = 0.7;

const easeOutBack = (t: number): number => {
	const c1 = 1.5;
	const c3 = c1 + 1;
	return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};

function makeStem({
	base,
	tip,
	slot,
	radius,
	key,
	now,
}: {
	base: THREE.Vector3;
	tip: THREE.Vector3;
	slot: Slot;
	radius: number;
	key: string;
	now: number;
}): Stem {
	const group = new THREE.Group();
	group.position.copy(base);

	// Geometry is built from the base outward, so the group's origin is the point the stem
	// pivots on. Rotating the group is then exactly a stalk bending.
	const local = tip.clone().sub(base);
	const stemMaterial = surface("#4b6f45", 0.85);
	const leafMaterial = surface("#3f6440", 0.72);

	const curve = new THREE.CatmullRomCurve3([
		new THREE.Vector3(0, 0, 0),
		new THREE.Vector3(local.x * 0.45, local.y * 0.5, local.z * 0.45),
		local,
	]);

	const tube = new THREE.Mesh(
		new THREE.TubeGeometry(curve, 24, 0.011, 7, false),
		stemMaterial,
	);
	tube.castShadow = true;
	group.add(tube);

	for (let i = 1; i <= 2; i++) {
		const point = curve.getPoint(0.62 + (i / 3) * 0.3);
		const leaf = new THREE.Mesh(leafGeometry(0.26, 0.1), leafMaterial);
		leaf.geometry.translate(0, 0.13, 0);
		leaf.position.copy(point);
		leaf.rotation.set(0, i * 2.1, (i % 2 ? 1 : -1) * 1.18);
		leaf.castShadow = true;
		group.add(leaf);
	}

	const bloom = makeBloom(slot, radius);
	bloom.position.copy(local);
	bloom.rotation.set(0.18, Math.random() * 0.6 + 0.2, 0.1);
	group.add(bloom);

	return {
		group,
		key,
		lean: new THREE.Vector2(base.x, base.z).normalize(),
		swing: new THREE.Vector2(),
		vel: new THREE.Vector2(),
		born: now,
		phase: Math.random() * Math.PI * 2,
		baseY: base.y,
	};
}

/**
 * Where a new stem goes: the freest spot on the dome, so adding a flower never shoves the
 * ones already placed. Existing stems keep their position for as long as they are in the
 * bunch, which is what makes adding feel like building rather than re-rolling.
 */
function freeSpot(
	existing: Stem[],
	rimY: number,
	tune: SceneTune,
): THREE.Vector3 {
	const domeHeight = (tune.height ?? 0.95) * 1.05;
	const spread = tune.spread ?? 0.4;
	// How far out on the dome the next stem sits. It grows with the bunch, but slowly, so the
	// shape stays a posy instead of flattening into a disc.
	const ring = Math.sqrt(
		(existing.length + 0.7) / Math.max(existing.length + 1, 6),
	);
	const radius = spread * (0.42 + ring * 1.5);
	const height = rimY + domeHeight * (1 - ring * 0.72) + 0.12;

	let best: THREE.Vector3 | null = null;
	let bestGap = -1;

	// Candidates differ only in azimuth, so the free spot is always on the same dome ring.
	for (let i = 0; i < 48; i++) {
		const angle = i * 2.39996;
		const candidate = new THREE.Vector3(
			Math.cos(angle) * radius,
			height,
			Math.sin(angle) * radius * 0.86,
		);

		let gap = Number.POSITIVE_INFINITY;
		for (const stem of existing) {
			gap = Math.min(gap, stem.group.position.distanceTo(candidate));
		}
		if (gap > bestGap) {
			bestGap = gap;
			best = candidate;
		}
	}

	return best ?? new THREE.Vector3(0, height, 0);
}

function buildBouquet(
	slots: Slot[],
	tune: SceneTune,
	now: number,
): { root: THREE.Group; stems: Stem[] } {
	const root = new THREE.Group();
	if (tune.vase !== false) {
		const vase = makeVase();
		vase.position.y = -1.5;
		root.add(vase);
	}

	const rimY = -1.5 + 1.05 * 0.94;
	const stems: Stem[] = [];

	slots.forEach((slot, i) => {
		const tip = freeSpot(stems, rimY, tune);
		const base = new THREE.Vector3(
			Math.cos(i * 2.39996) * 0.045,
			rimY - 0.18,
			Math.sin(i * 2.39996) * 0.045,
		);
		const radius = (SPECIES_RADIUS[slot.speciesId] ?? 0.26) * (tune.bloom ?? 1);
		const stem = makeStem({
			base,
			tip,
			slot,
			radius,
			key: `${slot.speciesId}:${slot.color}:${i}`,
			now,
		});
		root.add(stem.group);
		stems.push(stem);
	});

	if (tune.vase === false) return { root, stems };

	const collarProfile: THREE.Vector2[] = [];
	for (let i = 0; i <= 10; i++) {
		const t = i / 10;
		collarProfile.push(new THREE.Vector2(0.075 + t * 0.255, -1.32 + t * 0.7));
	}
	const collar = new THREE.Mesh(
		new THREE.LatheGeometry(collarProfile, 48),
		surface("#c9b493", 0.95),
	);
	collar.castShadow = true;
	collar.receiveShadow = true;
	root.add(collar);

	const tie = new THREE.Mesh(
		new THREE.TorusGeometry(0.082, 0.012, 8, 32),
		surface("#b9a17a", 0.95),
	);
	tie.rotation.x = Math.PI / 2;
	tie.position.y = -1.3;
	root.add(tie);

	return { root, stems };
}

/**
 * Step every stem's spring, then apply the tilt as a rotation about its base. Wind is a slow
 * breath; turning the bunch adds centrifugal lean and a lag behind the rotation, so the heads
 * swing with weight instead of moving rigidly.
 */
function stepStems(
	stems: Stem[],
	now: number,
	dt: number,
	yawVel: number,
	gust: number,
): void {
	for (const stem of stems) {
		const age = now - stem.born;
		const grow = Math.min(1, age / GROW_SECONDS);
		stem.group.scale.setScalar(Math.max(0.001, easeOutBack(grow)));
		stem.group.position.y = stem.baseY - (1 - grow) * 0.28;

		const breath =
			Math.sin(now * 0.9 + stem.phase) +
			0.5 * Math.sin(now * 1.7 + stem.phase * 2);
		const gustX = breath * WIND * (0.4 + gust);
		const gustZ =
			Math.cos(now * 0.77 + stem.phase * 1.3) * WIND * 0.8 * (0.4 + gust);

		const centrifugal = yawVel * yawVel * 0.06;
		const accX =
			-STEM_K * stem.swing.x -
			STEM_C * stem.vel.x +
			gustX +
			stem.lean.x * centrifugal -
			yawVel * 0.12;
		const accZ =
			-STEM_K * stem.swing.y -
			STEM_C * stem.vel.y +
			gustZ +
			stem.lean.y * centrifugal;

		stem.vel.x += accX * dt;
		stem.vel.y += accZ * dt;
		stem.swing.x += stem.vel.x * dt;
		stem.swing.y += stem.vel.y * dt;

		const magnitude = Math.hypot(stem.swing.x, stem.swing.y);
		if (magnitude > STEM_MAX) {
			const scale = STEM_MAX / magnitude;
			stem.swing.multiplyScalar(scale);
			stem.vel.multiplyScalar(0.6);
		}

		// Negative z leans the head toward +x, which is the axis the wind pushes on.
		stem.group.rotation.z = -stem.swing.x;
		stem.group.rotation.x = stem.swing.y;
	}
}

export type BouquetSceneHandle = {
	setSlots: (slots: Slot[]) => void;
	dispose: () => void;
};

/**
 * One WebGL bouquet for the whole shop. The hero mounts it; nothing else does, because a
 * context per row would be waste and the catalogue already has a flat SVG renderer.
 */
export function mountBouquet(
	host: HTMLElement,
	initial: Slot[],
	tune: SceneTune = {},
): BouquetSceneHandle {
	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = tune.exposure ?? 1.02;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.setClearColor(0x000000, 0);
	host.appendChild(renderer.domElement);

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(tune.fov ?? 32, 1, 0.05, 40);

	const pmrem = new THREE.PMREMGenerator(renderer);
	scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
	scene.environmentIntensity = 0.7;

	const key = new THREE.DirectionalLight(0xfff4e2, 3);
	key.position.set(2.4, 4, 3);
	key.castShadow = true;
	key.shadow.mapSize.set(1024, 1024);
	key.shadow.camera.near = 0.5;
	key.shadow.camera.far = 12;
	key.shadow.camera.left = -1.6;
	key.shadow.camera.right = 1.6;
	key.shadow.camera.top = 1.8;
	key.shadow.camera.bottom = -1.2;
	key.shadow.bias = -0.0012;

	const fill = new THREE.DirectionalLight(0xdfe9ff, 0.8);
	fill.position.set(-3, 1.6, 1.4);
	const rim = new THREE.DirectionalLight(0xffe6c4, 1.4);
	rim.position.set(-1.2, 2.2, -3);
	scene.add(key, fill, rim, new THREE.AmbientLight(0xffffff, 0.5));

	const group = new THREE.Group();
	scene.add(group);

	const ground = new THREE.Mesh(
		new THREE.PlaneGeometry(14, 14),
		new THREE.ShadowMaterial({ color: 0x1d2a23, opacity: 0.13 }),
	);
	ground.rotation.x = -Math.PI / 2;
	ground.position.y = -1.5;
	ground.receiveShadow = true;
	ground.visible = tune.ground !== false;
	scene.add(ground);

	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
	const SWAY = { amplitude: 0.3, speed: 0.55 };
	let current: THREE.Group | null = null;
	let stems: Stem[] = [];
	let rimY = -1.5 + 1.05 * 0.94;
	let framedRadius = 0;
	let targetYaw = tune.yaw ?? -0.42;
	let yaw = targetYaw;
	let swayClock = 0;
	let gustClock = 0;
	let gustNext = 4;
	let gustLevel = 0;
	let autoSway = !reduced.matches && tune.sway !== false;
	let dragging = false;
	let lastX = 0;
	let frame = 0;

	/**
	 * Framing has to measure the bunch at full size, because stems are still growing in when
	 * this runs. It also only reframes when the bunch actually got bigger, so adding a flower
	 * does not nudge the camera.
	 */
	function frameObject(force = false): void {
		if (tune.dist) {
			camera.position.set(0, tune.camY ?? 0.45, tune.dist);
			camera.lookAt(0, tune.lookY ?? 0.1, 0);
			return;
		}

		const saved = stems.map((stem) => ({
			scale: stem.group.scale.x,
			y: stem.group.position.y,
		}));
		for (const stem of stems) {
			stem.group.scale.setScalar(1);
			stem.group.position.y = stem.baseY;
		}
		group.updateMatrixWorld(true);

		const sphere = new THREE.Box3()
			.setFromObject(group)
			.getBoundingSphere(new THREE.Sphere());

		for (const [index, stem] of stems.entries()) {
			stem.group.scale.setScalar(saved[index].scale);
			stem.group.position.y = saved[index].y;
		}

		if (!force && sphere.radius <= framedRadius * 1.02) return;
		framedRadius = sphere.radius;

		const vFov = (camera.fov * Math.PI) / 180;
		const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
		const distance =
			(sphere.radius * (tune.pad ?? 1.12)) / Math.sin(Math.min(vFov, hFov) / 2);
		camera.position.set(0, sphere.center.y + 0.14 * sphere.radius, distance);
		camera.lookAt(0, sphere.center.y - sphere.radius * 0.04, 0);
	}

	/**
	 * Slots are matched by identity, so an unchanged flower keeps its place and its swing.
	 * Only the stems that appeared grow in, and only the ones that left are disposed.
	 */
	function setSlots(slots: Slot[]): void {
		if (!current) {
			const built = buildBouquet(slots, tune, performance.now() / 1000);
			current = built.root;
			stems = built.stems;
			rimY = -1.5 + 1.05 * 0.94;
			group.add(current);
			frameObject(true);
			return;
		}

		const wanted = new Map<string, Slot>();
		slots.forEach((slot, i) => {
			wanted.set(`${slot.speciesId}:${slot.color}:${i}`, slot);
		});

		const kept: Stem[] = [];
		for (const stem of stems) {
			if (wanted.has(stem.key)) {
				kept.push(stem);
				wanted.delete(stem.key);
			} else {
				current.remove(stem.group);
				stem.group.traverse((node) => {
					if (node instanceof THREE.Mesh) node.geometry.dispose();
				});
			}
		}

		const now = performance.now() / 1000;
		for (const [key, slot] of wanted) {
			const tip = freeSpot(kept, rimY, tune);
			const index = kept.length;
			const base = new THREE.Vector3(
				Math.cos(index * 2.39996) * 0.045,
				rimY - 0.18,
				Math.sin(index * 2.39996) * 0.045,
			);
			const radius =
				(SPECIES_RADIUS[slot.speciesId] ?? 0.26) * (tune.bloom ?? 1);
			const stem = makeStem({ base, tip, slot, radius, key, now });
			current.add(stem.group);
			kept.push(stem);

			// A new stem nudges its neighbours, the way a hand moving in a bunch does.
			for (const other of kept) {
				if (other === stem) continue;
				const away = other.group.position.clone().sub(base);
				if (away.lengthSq() < 0.0001) continue;
				const push = Math.max(0, 0.9 - away.length()) * 0.9;
				other.vel.x += away.normalize().x * push;
			}
		}

		stems = kept;
		frameObject();
	}

	function resize(): void {
		const rect = host.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) return;
		renderer.setSize(rect.width, rect.height, false);
		camera.aspect = rect.width / rect.height;
		camera.updateProjectionMatrix();
		frameObject(true);
	}

	setSlots(initial);
	resize();

	const clock = new THREE.Clock();
	function tick(): void {
		const delta = Math.min(clock.getDelta(), 0.05);
		swayClock += delta;
		if (autoSway && !reduced.matches) {
			targetYaw =
				(tune.yaw ?? -0.42) + Math.sin(swayClock * SWAY.speed) * SWAY.amplitude;
		}
		const before = yaw;
		yaw += (targetYaw - yaw) * Math.min(1, delta * 3);
		const yawVel = delta > 0 ? (yaw - before) / delta : 0;
		group.rotation.y = yaw;

		// A slow breath of wind, with the occasional gust so the bunch is never mechanical.
		gustClock += delta;
		if (gustClock > gustNext) {
			gustClock = 0;
			gustNext = 3 + Math.random() * 5;
			gustLevel = 0.5 + Math.random() * 0.7;
		}
		gustLevel *= 1 - Math.min(1, delta * 1.4);

		if (!reduced.matches) {
			stepStems(stems, performance.now() / 1000, delta, yawVel, gustLevel);
		}

		renderer.render(scene, camera);
		frame = requestAnimationFrame(tick);
	}
	frame = requestAnimationFrame(tick);

	function onPointerDown(event: PointerEvent): void {
		dragging = true;
		lastX = event.clientX;
		autoSway = false;
		host.classList.add("is-dragging");
	}
	function onPointerMove(event: PointerEvent): void {
		if (!dragging) return;
		targetYaw += (event.clientX - lastX) * 0.008;
		lastX = event.clientX;
	}
	function onPointerUp(): void {
		dragging = false;
		host.classList.remove("is-dragging");
	}
	function onKey(event: KeyboardEvent): void {
		const step =
			event.key === "ArrowLeft" ? -0.35 : event.key === "ArrowRight" ? 0.35 : 0;
		if (!step) return;
		event.preventDefault();
		autoSway = false;
		targetYaw += step;
	}

	host.classList.add("canvas-host");
	host.tabIndex = 0;
	host.setAttribute("role", "application");
	host.setAttribute(
		"aria-label",
		"Bouquet preview, use the arrow keys to turn it",
	);
	host.addEventListener("pointerdown", onPointerDown);
	window.addEventListener("pointermove", onPointerMove);
	window.addEventListener("pointerup", onPointerUp);
	window.addEventListener("pointercancel", onPointerUp);
	host.addEventListener("keydown", onKey);
	const observer = new ResizeObserver(resize);
	observer.observe(host);

	return {
		setSlots,
		dispose() {
			cancelAnimationFrame(frame);
			observer.disconnect();
			host.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("pointermove", onPointerMove);
			window.removeEventListener("pointerup", onPointerUp);
			window.removeEventListener("pointercancel", onPointerUp);
			host.removeEventListener("keydown", onKey);
			current?.traverse((node) => {
				if (node instanceof THREE.Mesh) node.geometry.dispose();
			});
			renderer.dispose();
			pmrem.dispose();
			renderer.domElement.remove();
		},
	};
}

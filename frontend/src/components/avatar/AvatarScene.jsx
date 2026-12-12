import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { updateAvatarAnimation } from './AnimationManager.js';
import { updateFace } from './FacialController.js';
import { updateLipSync } from './LipSyncController.js';

function makeTeacherModel(teacher) {
	const group = new THREE.Group();
	const skin = new THREE.MeshStandardMaterial({ color: '#b87955', roughness: 0.82 });
	const hair = new THREE.MeshStandardMaterial({ color: '#26332d', roughness: 0.9 });
	const jacket = new THREE.MeshStandardMaterial({
		color: teacher === 'female' ? '#3d7969' : '#506c7c',
		roughness: 0.82,
	});
	const shirt = new THREE.MeshStandardMaterial({ color: '#f0eee3', roughness: 0.88 });
	const eyeWhite = new THREE.MeshStandardMaterial({ color: '#fffdf8', roughness: 0.4 });
	const iris = new THREE.MeshStandardMaterial({ color: '#263e42', roughness: 0.35 });
	const mouthMaterial = new THREE.MeshStandardMaterial({ color: '#783e3b', roughness: 0.65 });

	const torso = new THREE.Mesh(new THREE.SphereGeometry(0.72, 32, 24), jacket);
	torso.scale.set(1.05, 1.18, 0.62);
	torso.position.y = -0.62;
	group.add(torso);

	const shirtFront = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 20), shirt);
	shirtFront.scale.set(0.72, 1.12, 0.3);
	shirtFront.position.set(0, -0.58, 0.36);
	group.add(shirtFront);

	const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.42, 24), skin);
	neck.position.set(0, 0.08, 0.02);
	group.add(neck);

	const head = new THREE.Group();
	head.position.set(0, 0.76, 0.02);
	group.add(head);

	const face = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 32), skin);
	face.scale.set(0.84, 1, 0.82);
	head.add(face);

	const hairCap = new THREE.Mesh(
		new THREE.SphereGeometry(0.51, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52),
		hair,
	);
	hairCap.scale.set(0.91, 0.96, 0.9);
	hairCap.position.set(0, 0.08, -0.015);
	head.add(hairCap);

	if (teacher === 'female') {
		const bun = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 20), hair);
		bun.position.set(0, 0.22, -0.37);
		head.add(bun);
	} else {
		const sideHair = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 20), hair);
		sideHair.scale.set(1.2, 0.85, 0.85);
		sideHair.position.set(0, 0.27, -0.23);
		head.add(sideHair);
	}

	const eyes = [];
	[-0.16, 0.16].forEach((x) => {
		const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 16), eyeWhite);
		eye.scale.set(1.2, 1, 0.55);
		eye.position.set(x, 0.015, 0.382);
		head.add(eye);
		eyes.push(eye);

		const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), iris);
		pupil.position.set(x, 0.012, 0.414);
		head.add(pupil);
	});

	const nose = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 16), skin);
	nose.scale.set(0.55, 0.9, 0.62);
	nose.position.set(0, -0.085, 0.405);
	head.add(nose);

	const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), mouthMaterial);
	mouth.scale.set(1.15, 0.1, 0.28);
	mouth.position.set(0, -0.22, 0.397);
	head.add(mouth);

	const armGeometry = new THREE.CylinderGeometry(0.13, 0.16, 0.76, 24);
	const leftArm = new THREE.Mesh(armGeometry, jacket);
	leftArm.position.set(-0.67, -0.66, 0.02);
	leftArm.rotation.z = 0.12;
	group.add(leftArm);

	const rightArm = new THREE.Mesh(armGeometry, jacket);
	rightArm.position.set(0.67, -0.66, 0.02);
	rightArm.rotation.z = -0.12;
	group.add(rightArm);

	return { group, head, leftArm, rightArm, eyes, mouth, speaking: false };
}

export default function AvatarScene({ teacher, animation, speaking }) {
	const hostRef = useRef(null);
	const modelRef = useRef(null);
	const stateRef = useRef({ animation, speaking });
	const [renderError, setRenderError] = useState('');

	useEffect(() => {
		stateRef.current = { animation, speaking };
		if (modelRef.current) modelRef.current.speaking = speaking || animation === 'talking';
	}, [animation, speaking]);

	useEffect(() => {
		const host = hostRef.current;
		if (!host) return undefined;

		let renderer;
		let frameId;
		let resizeObserver;
		let model;
		try {
			renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
			renderer.setSize(host.clientWidth, host.clientHeight);
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			host.replaceChildren(renderer.domElement);

			const scene = new THREE.Scene();
			const camera = new THREE.PerspectiveCamera(33, host.clientWidth / host.clientHeight, 0.1, 40);
			camera.position.set(0, 0.31, 4.35);
			camera.lookAt(0, 0.12, 0);

			scene.add(new THREE.HemisphereLight('#f5faf6', '#61736a', 2.1));
			const keyLight = new THREE.DirectionalLight('#fff0d9', 2.4);
			keyLight.position.set(-2.5, 3.2, 4);
			scene.add(keyLight);
			const fillLight = new THREE.DirectionalLight('#d3e2e8', 1.1);
			fillLight.position.set(2.4, 1, 2.5);
			scene.add(fillLight);

			model = makeTeacherModel(teacher);
			modelRef.current = model;
			scene.add(model.group);

			resizeObserver = new ResizeObserver(() => {
				if (!host.clientWidth || !host.clientHeight) return;
				camera.aspect = host.clientWidth / host.clientHeight;
				camera.updateProjectionMatrix();
				renderer.setSize(host.clientWidth, host.clientHeight);
			});
			resizeObserver.observe(host);

			const clock = new THREE.Clock();
			function render() {
				const time = clock.getElapsedTime();
				const state = stateRef.current;
				updateAvatarAnimation(model, state.animation, time, state.speaking);
				updateLipSync(model, time, state.speaking || state.animation === 'talking');
				updateFace(model, time);
				renderer.render(scene, camera);
				frameId = window.requestAnimationFrame(render);
			}
			render();
		} catch (error) {
			setRenderError(error instanceof Error ? error.message : '3D rendering is unavailable.');
		}

		return () => {
			window.cancelAnimationFrame(frameId);
			resizeObserver?.disconnect();
			if (model) {
				model.group.traverse((object) => {
					object.geometry?.dispose();
					if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
					else object.material?.dispose();
				});
			}
			renderer?.dispose();
			host.replaceChildren();
			modelRef.current = null;
		};
	}, [teacher]);

	return (
		<div className="avatar-scene" ref={hostRef}>
			{renderError && <p className="avatar-scene-error">3D preview unavailable: {renderError}</p>}
		</div>
	);
}

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Sky blue background

// Camera (Perspective)
const camera = new THREE.PerspectiveCamera(
  75, // field of view
  window.innerWidth / window.innerHeight, // aspect ratio
  0.1, // near clipping plane
  1000 // far clipping plane
);
camera.position.z = 3;

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0, 0);
controls.enablePan = false;
controls.minDistance = 3;
controls.maxDistance = 15;

// Wizard Character
const wizard = new THREE.Group();
scene.add(wizard);

// Wizard Body (cylinder for torso)
const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1.2, 8);
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x4169e1 }); // Royal blue
const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
body.position.y = 0.6;
body.castShadow = true;
wizard.add(body);

// Wizard Head
const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
const headMaterial = new THREE.MeshStandardMaterial({ color: 0xfdbcb4 }); // Skin tone
const head = new THREE.Mesh(headGeometry, headMaterial);
head.position.y = 1.4;
head.castShadow = true;
wizard.add(head);

// Wizard Hat
const hatGeometry = new THREE.ConeGeometry(0.3, 0.8, 8);
const hatMaterial = new THREE.MeshStandardMaterial({ color: 0x800080 }); // Purple
const hat = new THREE.Mesh(hatGeometry, hatMaterial);
hat.position.y = 2.0;
hat.castShadow = true;
wizard.add(hat);

// Wizard Arms
const armGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 6);
const armMaterial = new THREE.MeshStandardMaterial({ color: 0xfdbcb4 }); // Skin tone

const leftArm = new THREE.Mesh(armGeometry, armMaterial);
leftArm.position.set(-0.4, 0.8, 0);
leftArm.rotation.z = Math.PI / 6;
leftArm.castShadow = true;
wizard.add(leftArm);

const rightArm = new THREE.Mesh(armGeometry, armMaterial);
rightArm.position.set(0.4, 0.8, 0);
rightArm.rotation.z = -Math.PI / 6;
rightArm.castShadow = true;
wizard.add(rightArm);

// Wizard Staff
const staffGeometry = new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6);
const staffMaterial = new THREE.MeshStandardMaterial({ color: 0x8b4513 }); // Brown
const staff = new THREE.Mesh(staffGeometry, staffMaterial);
staff.position.set(0.6, 1.0, 0);
staff.castShadow = true;
wizard.add(staff);

// Staff Orb
const orbGeometry = new THREE.SphereGeometry(0.1, 8, 8);
const orbMaterial = new THREE.MeshStandardMaterial({ 
  color: 0x00ffff, 
  emissive: 0x004444 
}); // Glowing cyan
const orb = new THREE.Mesh(orbGeometry, orbMaterial);
orb.position.set(0.6, 1.75, 0);
wizard.add(orb);

// Set wizard position
wizard.position.y = 0.6; // Adjust so wizard stands on ground
wizard.castShadow = true;

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x32cd32, roughness: 0.9, metalness: 0 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.6;
ground.receiveShadow = true;
scene.add(ground);

// Add a box obstacle
const boxGeometry = new THREE.BoxGeometry(2, 2, 2);
const boxMaterial = new THREE.MeshStandardMaterial({ color: 0xff6347 });
const box = new THREE.Mesh(boxGeometry, boxMaterial);
box.position.set(0, 0.4, -5);
box.castShadow = true;
box.receiveShadow = true;
scene.add(box);

// add a second box obstacle
const box2Geometry = new THREE.BoxGeometry(2, 2, 2);
const box2Material = new THREE.MeshStandardMaterial({ color: 0x32cd32 });
const box2 = new THREE.Mesh(box2Geometry, box2Material);
box2.position.set(3, 0.4, -2);
box2.castShadow = true;
box2.receiveShadow = true;
scene.add(box2);

// Lights
const ambient = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambient);

const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(5, 8, 3);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
scene.add(dirLight);

const dirLight2 = new THREE.DirectionalLight(0xffffff, 1);
dirLight2.position.set(-5, 8, -3);
dirLight2.castShadow = true;
dirLight2.shadow.mapSize.set(1024, 1024);
scene.add(dirLight2);

// Movement system with gravity and jumping
const velocity = new THREE.Vector3(0, 0, 0);
const acceleration = 0.05;
const maxSpeed = 0.15;
const friction = 0.92;
const gravity = -0.02;
const jumpForce = 0.3;
const groundLevel = 0.6; // wizard height adjustment
const wizardRadius = 0.4; // wizard collision radius

let isGrounded = true;
let animationTime = 0;

const keys = {
  w: false,
  a: false,
  s: false,
  d: false,
  ' ': false // spacebar for jump
};

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key in keys) {
    keys[key] = true;
  }
  if (event.key === ' ' && isGrounded) {
    velocity.y = jumpForce;
    isGrounded = false;
  }
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (key in keys) {
    keys[key] = false;
  }
});

// Camera control
let cameraAngle = 0;
let cameraHeight = 2;
let cameraDistance = 5;

window.addEventListener('mousemove', (event) => {
  if (event.buttons === 1) {
    cameraAngle += event.movementX * 0.005;
    cameraHeight = Math.max(0.5, Math.min(5, cameraHeight - event.movementY * 0.01));
  }
});

window.addEventListener('wheel', (event) => {
  cameraDistance = Math.max(3, Math.min(15, cameraDistance + event.deltaY * 0.01));
});

// Helper function to check collision with a box
function checkBoxCollision(boxMesh) {
  const boxHalfSize = new THREE.Vector3(1, 1, 1);
  const distance = new THREE.Vector3();
  distance.subVectors(wizard.position, boxMesh.position);
  
  const clamped = new THREE.Vector3(
    Math.max(-boxHalfSize.x, Math.min(boxHalfSize.x, distance.x)),
    Math.max(-boxHalfSize.y, Math.min(boxHalfSize.y, distance.y)),
    Math.max(-boxHalfSize.z, Math.min(boxHalfSize.z, distance.z))
  );
  
  const closest = new THREE.Vector3();
  closest.addVectors(boxMesh.position, clamped);
  
  const distanceToClosest = wizard.position.distanceTo(closest);
  
  return {
    colliding: distanceToClosest < wizardRadius,
    closest: closest,
    boxTop: boxMesh.position.y + boxHalfSize.y,
    boxMesh: boxMesh
  };
}

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  animationTime += 0.05;
  
  // Apply acceleration based on key presses
  if (keys.w) velocity.z -= acceleration;
  if (keys.s) velocity.z += acceleration;
  if (keys.a) velocity.x -= acceleration;
  if (keys.d) velocity.x += acceleration;
  
  // Clamp horizontal velocity to max speed
  const horizontalVelocity = new THREE.Vector2(velocity.x, velocity.z);
  if (horizontalVelocity.length() > maxSpeed) {
    horizontalVelocity.normalize().multiplyScalar(maxSpeed);
    velocity.x = horizontalVelocity.x;
    velocity.z = horizontalVelocity.y;
  }
  
  // Apply gravity
  velocity.y += gravity;
  
  // Store old position for collision detection
  const oldPosition = wizard.position.clone();
  
  // Apply velocity to position
  wizard.position.add(velocity);
  
  // Ground collision
  let onSurface = false;
  if (wizard.position.y <= groundLevel) {
    wizard.position.y = groundLevel;
    velocity.y = 0;
    onSurface = true;
  }
  
  // Check collision with both boxes
  const box1Collision = checkBoxCollision(box);
  const box2Collision = checkBoxCollision(box2);
  
  // Handle box collisions
  [box1Collision, box2Collision].forEach(collision => {
    if (collision.colliding) {
      const boxTopLevel = collision.boxTop + wizardRadius;
      const wizardBottom = wizard.position.y - wizardRadius;
      const oldWizardBottom = oldPosition.y - wizardRadius;
      
      // Check if wizard is landing on top (was above the box top in previous frame)
      if (oldWizardBottom >= collision.boxTop - 0.1 && wizardBottom < collision.boxTop + 0.2) {
        // Land on top of the box
        wizard.position.y = boxTopLevel;
        velocity.y = 0;
        onSurface = true;
      } else {
        // Side or bottom collision - push back
        wizard.position.copy(oldPosition);
        velocity.x *= 0.3;
        velocity.z *= 0.3;
      }
    }
  });
  
  isGrounded = onSurface;
  
  // Check if fallen off the edge (ground is 20x20, centered at origin)
  const groundSize = 10; // half of 20
  if (Math.abs(wizard.position.x) > groundSize || Math.abs(wizard.position.z) > groundSize || wizard.position.y < -5) {
    // Respawn at center
    wizard.position.set(0, groundLevel, 0);
    velocity.set(0, 0, 0);
  }
  
  // Apply friction only when on ground
  if (isGrounded) {
    velocity.x *= friction;
    velocity.z *= friction;
  }
  
  // WIZARD ANIMATIONS
  const isMoving = Math.abs(velocity.x) > 0.01 || Math.abs(velocity.z) > 0.01;
  
  if (isMoving && isGrounded) {
    // Walking animation - sway the wizard
    wizard.rotation.z = Math.sin(animationTime * 8) * 0.05;
    
    // Arm swinging
    leftArm.rotation.x = Math.sin(animationTime * 8) * 0.3;
    rightArm.rotation.x = -Math.sin(animationTime * 8) * 0.3;
    
    // Hat bobbing
    hat.position.y = 2.0 + Math.sin(animationTime * 8) * 0.02;
    
    // Staff movement
    staff.rotation.z = Math.sin(animationTime * 6) * 0.1;
  } else {
    // Idle animation - gentle sway
    wizard.rotation.z = Math.sin(animationTime * 2) * 0.02;
    leftArm.rotation.x = Math.sin(animationTime * 3) * 0.1;
    rightArm.rotation.x = Math.sin(animationTime * 3 + 1) * 0.1;
    hat.position.y = 2.0 + Math.sin(animationTime * 3) * 0.01;
  }
  
  // Jump animation
  if (!isGrounded) {
    // Spread arms during jump
    leftArm.rotation.z = Math.PI / 3;
    rightArm.rotation.z = -Math.PI / 3;
    wizard.rotation.x = velocity.y * 0.5; // Lean based on jump velocity
  } else {
    // Reset arm positions
    leftArm.rotation.z = Math.PI / 6;
    rightArm.rotation.z = -Math.PI / 6;
    wizard.rotation.x = 0;
  }
  
  // Face movement direction
  if (isMoving) {
    const angle = Math.atan2(velocity.x, velocity.z);
    wizard.rotation.y = angle;
  }
  
  // Orb glow animation
  orb.material.emissive.setHSL(0.5, 1, 0.3 + Math.sin(animationTime * 4) * 0.2);
  
  // Make camera follow the wizard
  const cameraOffset = new THREE.Vector3(
    Math.sin(cameraAngle) * cameraDistance,
    cameraHeight,
    Math.cos(cameraAngle) * cameraDistance
  );
  camera.position.copy(wizard.position).add(cameraOffset);
  camera.lookAt(wizard.position);

  // Update OrbitControls target to follow the wizard
  controls.target.copy(wizard.position);

  controls.update();
  renderer.render(scene, camera);
}

animate();

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

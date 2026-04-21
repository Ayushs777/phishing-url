import { Canvas } from "@react-three/fiber";
import { Float, MeshDistortMaterial, OrbitControls, Sparkles } from "@react-three/drei";
import "./three.css";

function Knot() {
  return (
    <Float speed={1.25} rotationIntensity={0.8} floatIntensity={0.8}>
      <mesh>
        <torusKnotGeometry args={[0.9, 0.28, 220, 24]} />
        <MeshDistortMaterial
          color="#6ee7ff"
          emissive="#a78bfa"
          emissiveIntensity={0.45}
          metalness={0.35}
          roughness={0.2}
          distort={0.35}
          speed={2}
        />
      </mesh>
    </Float>
  );
}

export function ThreeHero() {
  return (
    <div className="threeCard" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 3.2], fov: 55 }} dpr={[1, 2]}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 3, 2]} intensity={1.2} />
        <Knot />
        <Sparkles count={70} scale={[6, 3, 2]} size={2.2} speed={0.6} color="#a78bfa" />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.8} />
      </Canvas>

      <div className="threeOverlay">
        <div className="threeTitle">3D Risk Visualizer</div>
        <div className="threeSub">Interactive scene for a modern cyber UI feel</div>
      </div>
    </div>
  );
}


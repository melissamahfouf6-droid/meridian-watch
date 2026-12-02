# Meridian

A luxury watch configurator. Scroll moves the camera through four shots — reveal, dial, profile, studio — and the case, dial, and strap can be changed while the piece stays in frame. The watch is procedural geometry, so the first load does not wait on a model file.

## Run it

```bash
npm install
npm run dev
```

The dev server listens on port 4737. `npm test` checks the camera path. `npm run build` typechecks and writes `dist/`.

## Scene architecture

UI and the WebGL scene do not share components.

| Path | Responsibility |
| --- | --- |
| `src/scene/` | Watch assembly, lights, camera rig, frame stats |
| `src/store/` | Zustand configurator state, plus a mutable scroll progress ref |
| `src/ui/` | Scroll story, finish controls, loader, debug readout |

`ScrollTrigger` writes progress into `scrollProgress` (a ref, so the scene does not re-render on every scroll tick) and only commits `section` / `studio` to the store when those values change. `CameraRig` reads the ref inside `useFrame` and damps the camera toward `cameraAt(progress, mobile)`. Past 92% of the story, damping steps aside and `OrbitControls` takes the camera. Zoom stays off so the wheel still scrolls the page. The canvas ignores pointers until that studio shot, which keeps the story scrollable.

The watch is a group of meshes: an open case, bezel, sapphire crystal, canvas dial, twelve instanced indices, hands driven by the system clock, and a strap. Bracelet links reuse the case material. Alligator and rubber share one leather material and crossfade into each other.

## PBR lighting

The case, bezel, crown, indices, and bracelet use `MeshPhysicalMaterial` (metalness, roughness, clearcoat). The crystal is a second physical material with transmission, thickness, and an IOR of 1.52, so the dial reads through sapphire instead of an alpha card.

Finishes are data, not new geometries:

| Finish | Metal | Roughness | Clearcoat |
| --- | --- | --- | --- |
| Brushed titanium | 1 | 0.46 | 0.08 |
| Rose gold | 1 | 0.20 | 0.35 |
| Matte ceramic | 0.02 | 0.72 | 0.18 |

`useFrame` lerps color, metalness, roughness, and clearcoat. Dial tones swap a 1024px canvas texture (the previous texture is disposed). Hand color follows the dial so the hands stay readable on ivory and on the dark tones.

There is no remote HDR. `@react-three/drei` `Environment` bakes one cubemap from local `Lightformer`s (a warm key, a cool fill, a copper rim, a ring behind the piece), then drops the floating-point buffer. A key spot, a cool spot, and a soft fill sit on top of that image-based light. The renderer uses ACES filmic tone mapping. The pixel ratio is clamped with `dpr={[1, 2]}`.

## Performance

- Geometries and materials are created once and disposed on unmount. Finish changes do not rebuild the case.
- Hour markers are one `InstancedMesh`, not twelve meshes.
- Scene components that never read the store are memoized. Scroll progress does not go through React.
- The environment cubemap is baked for a single frame (`frames={1}`).
- The frame-budget button reads FPS and `gl.info.render.calls` from inside the canvas, about twice a second, and only while it is open.
- `Suspense` wraps the watch chunk. A loader stays up until the WebGL context exists.

Desktop framing keeps the story in the left column and the canvas on the rest of the viewport. Under 760px the camera pulls back and the watch drops so the dial sits between the chapter text and the controls.

## Deploy

`vercel.json` is set for Vite (`dist/`). This repository does not invent a production URL. After `npx vercel --prod`, put the real deployment link here.

```bash
npm run build
npx vercel --prod
```

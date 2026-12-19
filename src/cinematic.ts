import {
  MathUtils,
  Vector3,
  type OrthographicCamera,
  type PerspectiveCamera,
} from "three";
import type { Condition } from "./site";
import type { Lighting } from "./lighting";
import type { View } from "./viewer";

export const shots = [
  {
    start: 0,
    moveSeconds: 5,
    view: "Overview",
    mode: "proposed",
    light: "day",
    title: "Two frontage roads",
  },
  {
    start: 5,
    moveSeconds: 5,
    view: "SB stop",
    mode: "existing",
    light: "day",
    title: "Southbound approach",
  },
  {
    start: 13,
    moveSeconds: 0,
    view: "SB stop",
    mode: "proposed",
    light: "day",
    title: "Same stop, new signals",
  },
  {
    start: 16,
    moveSeconds: 5,
    view: "Crosswalk",
    mode: "proposed",
    light: "day",
    title: "West crosswalk",
  },
  {
    start: 21,
    moveSeconds: 4,
    view: "EB stop",
    mode: "proposed",
    light: "day",
    title: "Under SH 249",
  },
  {
    start: 26,
    moveSeconds: 4,
    view: "Pole A",
    mode: "proposed",
    light: "night",
    title: "Pole A after dark",
  },
] as const satisfies readonly {
  start: number;
  moveSeconds: number;
  view: View;
  mode: Condition;
  light: Lighting;
  title: string;
}[];
export const duration = 30;
export type Shot = (typeof shots)[number];

// All offsets are relative to the preset in metres. Move eye and target
// together to keep the horizon level and leave the controls ready for a drag.
export function cameraMove(
  shot: Shot,
  camera: PerspectiveCamera | OrthographicCamera,
  target: Vector3,
) {
  if (shot.view === "EB stop") {
    camera.position.set(-6, 1.6, -6);
    target.set(-37, 4, -9);
    camera.lookAt(target);
  }
  const eye = camera.position.clone();
  const focus = target.clone();
  const forward = focus.clone().sub(eye).setY(0).normalize();
  const offset = new Vector3();
  return (seconds: number | null) => {
    offset.set(0, 0, 0);
    let zoom = 1;
    if (seconds !== null && shot.moveSeconds) {
      const t = MathUtils.smoothstep(seconds, 0, shot.moveSeconds);
      switch (shot.view) {
        case "Overview":
          offset.x = -56 * t;
          zoom += 0.55 * t;
          break;
        case "SB stop":
          // Arrive three seconds before the cut. Both holds use the
          // unmodified driver preset, including its lens and orientation.
          offset.copy(forward).multiplyScalar(-16 * (1 - t));
          break;
        case "Crosswalk":
          offset.copy(forward).multiplyScalar(3.6 * t);
          break;
        case "EB stop":
          offset.copy(forward).multiplyScalar(-3 * (1 - t));
          break;
        case "Pole A":
          zoom += 0.12 * t;
      }
    }
    camera.position.copy(eye).add(offset);
    target.copy(focus).add(offset);
    if (camera.zoom !== zoom) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
  };
}

export type Playback = "playing" | "paused" | "finished";

export function playFilm(
  cut: (shot: Shot) => ReturnType<typeof cameraMove>,
  status: (state: Playback) => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let elapsed = 0,
    start = 0,
    frame = 0;
  let current: Shot | undefined;
  let move: ReturnType<typeof cameraMove>;
  let last: number | null | undefined;
  let index = 0;
  function tick() {
    const now = performance.now();
    elapsed = Math.min(duration, (now - start) / 1000);
    while (index + 1 < shots.length && shots[index + 1].start <= elapsed)
      index++;
    const shot = shots[index];
    const entering = current !== shot;
    if (entering) {
      current = shot;
      move = cut(shot);
      last = undefined;
    }
    // Skip redundant scene draws on holds and during reduced-motion cuts.
    const time = reduced.matches
      ? null
      : Math.min(shot.moveSeconds, elapsed - shot.start);
    if (time !== last) {
      move(time);
      last = time;
    }
    // Cold street and Night shaders can take longer than a whole move.
    // Count the shot's first draw as setup, preserving its viewing time.
    if (entering) start += performance.now() - now;
    if (elapsed < duration) frame = requestAnimationFrame(tick);
    else status("finished");
  }
  function pause() {
    cancelAnimationFrame(frame);
    if (elapsed < duration) status("paused");
  }
  function resume() {
    start = performance.now() - elapsed * 1000;
    status("playing");
    tick();
  }
  function visibility() {
    if (document.hidden) pause();
  }
  document.addEventListener("visibilitychange", visibility);
  resume();
  return {
    pause,
    resume,
    stop() {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}

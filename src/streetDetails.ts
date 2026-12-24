import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bridgeAt, bridgeOutline } from "./bridge";
import profile from "../data/bridge.json";
import cabinets from "../data/existing.json";
import type { loadSite } from "./site";

// Viewer-only trims in plan feet. Read actual head and clamp anchors so
// neither the attachment nor its service loop can shift a plan symbol.
export function streetDetails(site: Awaited<ReturnType<typeof loadSite>>) {
  const groups: T.Mesh[] = [];
  for (const phase of ["shared", "existing", "proposed"] as const) {
    const root = phase === "shared" ? site.base : site[phase];
    const parts: T.BufferGeometry[] = [];
    function add(geo: T.BufferGeometry, color: string) {
      const rgb = new T.Color(color);
      const values = new Float32Array(geo.attributes.position.count * 3);
      for (let i = 0; i < values.length; i += 3) rgb.toArray(values, i);
      geo.setAttribute("color", new T.BufferAttribute(values, 3));
      parts.push(geo);
    }
    const seam = "#535354",
      trim = "#879095";
    for (const c of cabinets.cabinets) {
      const anchor = root.getObjectByName(phase + "/cabinet/" + c.id);
      if (!anchor) continue;
      const battery = c.id.endsWith("BBU");
      const width = battery ? 1.5 : 4,
        height = battery ? 3.4 : 5.5;
      const middle = phase === "proposed" ? 4.75 : 3.75;
      const box = (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        color: string,
      ) =>
        add(
          new T.BoxGeometry(w, h, d).translate(
            anchor.position.x + x,
            middle + y,
            anchor.position.z + z,
          ),
          color,
        );
      box(0, height / 2, 0, width + 0.075, 0.085, 2.15, trim);
      box(0, -height / 2 + 0.04, 0, width + 0.02, 0.09, 2.04, seam);
      for (const sign of [-1, 1]) {
        const x = sign * (width / 2 - 0.085);
        box(x, 0, 1, 0.024, height - 0.18, 0.032, seam);
        box(0, sign * (height / 2 - 0.1), 1, width - 0.15, 0.024, 0.032, seam);
        for (let i = 0; i < 6; i++)
          box(
            (sign * width) / 2,
            height / 2 - 0.38 - i * 0.09,
            0,
            0.045,
            0.048,
            1.2,
            seam,
          );
        for (const h of [-1, 0, 1])
          box(x, h * height * 0.35, 1.025, 0.06, 0.22, 0.08, trim);
      }
      if (battery) {
        // The battery box sits forward of the controller. Keep both
        // returns in the one foot where their side walls overlap.
        for (const z of [-0.8, -0.16]) {
          box(-0.04, -1.75, z, 1.46, 0.1, 0.12, trim);
          add(
            new T.BoxGeometry(1.44, 0.082, 0.1)
              .rotateZ(0.42)
              .translate(
                anchor.position.x - 0.105,
                middle - 2.05,
                anchor.position.z + z,
              ),
            trim,
          );
        }
      }
      const handle = width / 2 - 0.24;
      box(handle, 0.1, 1, 0.115, 0.42, 0.045, seam);
      box(handle, 0.12, 1.055, 0.053, 0.28, 0.085, "#b8bcbd");
      // Drip edge, recessed latch plate and blank equipment tag.
      box(0, height / 2 - 0.05, 1.08, width + 0.08, 0.12, 0.055, trim);
      box(handle, 0.1, 1.01, 0.21, 0.58, 0.018, "#343b41");
      box(
        -width / 2 + 0.45,
        height / 2 - 0.45,
        1.016,
        0.49,
        0.24,
        0.02,
        "#dedfd5",
      );
      if (!battery) {
        // One riser against the back, clamped above the slab.
        const x = anchor.position.x - 1.4,
          z = anchor.position.z - 1.12;
        add(
          new T.CylinderGeometry(0.084, 0.084, 3.1, 10).translate(
            x,
            middle - 1.2,
            z,
          ),
          trim,
        );
        for (const y of [-2.35, -0.5])
          box(-1.4, y, -1.1, 0.24, 0.08, 0.27, seam);
        box(-1.4, 0.46, -1.14, 0.5, 0.55, 0.33, trim);
      }
    }
    // Sheet 25 metered services and sheet 27 service V. Fit the face to
    // the existing enclosure on local +Z without moving the service pole.
    for (const s of cabinets.service) {
      const anchor = root.getObjectByName(phase + "/service/" + s.id);
      if (!anchor) continue;
      const { x, z } = anchor.position;
      const part = (
        geo: T.BufferGeometry,
        y: number,
        out: number,
        color: string,
      ) => add(geo.translate(x, y, z + out), color);
      for (const [radius, out, color] of [
        [0.43, 0.96, "#32393c"],
        [0.37, 1.05, "#acb2b1"],
        [0.3, 1.13, "#b7cdcd"],
      ] as const)
        part(
          new T.CylinderGeometry(radius, radius, 0.13, 18).rotateX(Math.PI / 2),
          5.52,
          out,
          color,
        );
      part(new T.BoxGeometry(0.32, 0.105, 0.02), 5.56, 1.2, "#304046");
      part(new T.BoxGeometry(1.4, 0.07, 0.93), 6.15, 0.53, trim);
      part(new T.BoxGeometry(1.22, 0.03, 0.05), 4.96, 0.93, seam);
      part(new T.BoxGeometry(0.23, 0.39, 0.12), 4.46, 0.97, "#252c2e");
      part(new T.BoxGeometry(0.13, 0.09, 0.16), 4.57, 1.1, trim);
      for (const [bottom, top] of [
        [0, 3.85],
        [6.15, 15.6],
      ])
        part(
          new T.CylinderGeometry(0.085, 0.085, top - bottom, 10),
          (top + bottom) / 2,
          0.31,
          trim,
        );
      for (const h of [1.5, 3.4, 7, 11, 15.5])
        part(new T.BoxGeometry(0.28, 0.09, 0.35), h, 0.27, seam);
      part(new T.BoxGeometry(0.32, 0.27, 0.51), 15.72, 0.4, trim);
    }
    if (phase === "shared") {
      // Wrap a narrow joint around each girder at the existing cap top.
      // Interpolate along the skew, then follow the longitudinal grade.
      for (const { v } of Object.values(profile.bentsFt)) {
        const [[a, b], [c, d]] = bridgeOutline(v, v + 1);
        for (let i = 0; i < profile.girders; i++) {
          const t =
            (3 + ((profile.widthFt - 6) * i) / (profile.girders - 1)) /
            profile.widthFt;
          const x = T.MathUtils.lerp(a, c, t),
            y = T.MathUtils.lerp(b, d, t);
          const band = new T.BoxGeometry(2.94, 0.22, 3.48);
          const pos = band.attributes.position;
          for (let j = 0; j < pos.count; j++) {
            const east = x + (pos.getX(j) * (c - a)) / profile.widthFt;
            const north =
              y + (pos.getX(j) * (d - b)) / profile.widthFt - pos.getZ(j);
            pos.setXYZ(
              j,
              east,
              bridgeAt(east, north).soffitFt + 3.105 + pos.getY(j),
              -north,
            );
          }
          band.computeVertexNormals();
          add(band, "#494744");
        }
      }
    } else {
      for (const { pole, mode } of site.pins) {
        if (phase !== mode) continue;
        const assembly = root.getObjectByName(phase + "/pole/" + pole.id)!;
        for (const h of pole.heads) {
          const clamp = assembly.getObjectByName(phase + "/mount/" + h.id);
          if (!clamp) continue;
          const head = assembly.getObjectByName(phase + "/head/" + h.id)!;
          const to = (x: number, y: number, z: number) =>
            new T.Vector3(x, y, z)
              .applyQuaternion(head.quaternion)
              .add(head.position);
          const path = new T.CatmullRomCurve3([
            clamp.position,
            to(0.26, 0.73, -0.68),
            to(0.37, -0.27, -0.67),
            to(0.19, -0.41, -0.58),
            to(0.14, -0.12, -0.43),
          ]);
          add(new T.TubeGeometry(path, 14, 0.025, 6, false), "#232527");
        }
      }
    }
    const batch = new T.Mesh(
      mergeGeometries(parts),
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }),
    );
    for (const part of parts) part.dispose();
    batch.scale.setScalar(0.3048);
    batch.name = "illustrative/" + phase + "/trim";
    batch.receiveShadow = true;
    batch.raycast = () => {};
    root.add(batch);
    groups.push(batch);
  }
  return (visible: boolean) => {
    for (const mesh of groups) mesh.visible = visible;
  };
}

// A second projection of the generated zinc map gives long tubes and
// small fittings the same scale of weathering, independent of mesh UVs.
function zinc(steel: T.MeshStandardMaterial, active: T.IUniform<number>) {
  const key = steel.customProgramCacheKey();
  steel.customProgramCacheKey = () => key + "/zinc";
  steel.onBeforeCompile = (shader) => {
    shader.uniforms.streetFinish = active;
    shader.fragmentShader =
      "uniform float streetFinish;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
        #include <roughnessmap_fragment>
        vec3 p = ((vec4(-vViewPosition,1.)-viewMatrix[3])*viewMatrix).xyz;
        vec2 uvZinc = p.xz*vec2(1.7,1.3) + p.y*vec2(.12,.47);
        float oxide = 1.-smoothstep(.68,.92,texture2D(map,uvZinc).g);
        float splash = 1.-smoothstep(.32,.86,p.y);
        float nearSteel = streetFinish*(1.-smoothstep(8.,25.,length(vViewPosition)));
        float patina = nearSteel*(.72*(oxide-.38)+splash*.65);
        diffuseColor.rgb *= 1.-patina*vec3(.14,.17,.21);
        roughnessFactor += .13*patina;
        `,
      );
  };
  steel.needsUpdate = true;
}

// Remember the original materials before Changes replaces them. Pole
// cylinders share a painted batch with the signal housings. The roadside
// batch contains pedestal bases as well as the cabinet slab.
export function hardwareFinishes(site: Awaited<ReturnType<typeof loadSite>>) {
  const bases: {
    material: T.MeshStandardMaterial;
    centre: T.Vector2;
    slab: boolean;
  }[] = [];
  function bind(root: T.Group, name: string, xy: number[], slab: boolean) {
    const mesh = root.getObjectByName(name) as T.Mesh<
      T.BufferGeometry,
      T.MeshStandardMaterial
    >;
    bases.push({
      material: mesh.material,
      centre: new T.Vector2(xy[0], -xy[1]).multiplyScalar(0.3048),
      slab,
    });
  }
  for (const { mode, pole } of site.pins)
    bind(site.hardware[mode], mode + "/matte/" + pole.id, pole.xy, false);
  for (const mode of ["shared", "existing", "proposed"] as const) {
    const root = mode === "shared" ? site.base : site.hardware[mode];
    const cabinet = cabinets.cabinets.find(
      (c) =>
        !c.id.endsWith("BBU") &&
        root.getObjectByName(mode + "/cabinet/" + c.id),
    );
    if (cabinet) bind(root, mode + "/concrete/bases", cabinet.xyFt, true);
  }
  return (map: T.Texture, active: T.IUniform<number>) => {
    zinc(site.steel, active);
    for (const { material, centre, slab } of bases) {
      const key = material.customProgramCacheKey();
      material.customProgramCacheKey = () => key + "/foot/" + slab;
      material.onBeforeCompile = (shader) => {
        shader.uniforms.footCentre = { value: centre };
        shader.uniforms.stone = { value: map };
        shader.uniforms.streetFinish = active;
        shader.fragmentShader =
          (slab ? "#define SLAB\n" : "") +
          "uniform vec2 footCentre; uniform sampler2D stone; uniform float streetFinish;\n" +
          shader.fragmentShader.replace(
            "#include <map_fragment>",
            `
          #include <map_fragment>
          #ifdef USE_FOG
            vec3 pFoot=((vec4(-vViewPosition,1.)-viewMatrix[3])*viewMatrix).xyz;
            vec2 offsetM=pFoot.xz-footCentre;
            // Broken splash stain above the contact shadow. Keep the
            // tops of even the shorter mast foundations clear.
            if(pFoot.y<.25 && streetFinish>0.){
              vec2 streaks=pFoot.xz*1.4+vec2(.16,-.23)*pFoot.y;
              float wash=textureLod(stone,streaks,2.5).g;
              float band=1.-smoothstep(.16,.25,pFoot.y);
              float nearBase=1.-smoothstep(6.,18.,length(vViewPosition));
              float stain=nearBase*band*clamp(.32+2.4*(.16-wash),.05,.48);
              diffuseColor.rgb *= 1.-stain*vec3(.78,.91,1.);
            }
            #ifdef SLAB
              vec2 uv=(pFoot.xz+vec2(.63,-.78)*pFoot.y)*.5;
              vec2 gap=max(abs(offsetM)-vec2(.6096,.3048),vec2(0.));
              float stoneValue=texture2D(stone,uv).g;
              float contact=.49*exp(-length(gap)*14.)+.17*exp(-length(gap)*3.);
              diffuseColor.rgb *= vec3(1.,.94,.86)*clamp(.72+1.39*stoneValue,.64,1.38)*(1.-contact);
            #else
              if(pFoot.y<.26){
                float r=length(offsetM);
                float top=smoothstep(.25,.256,pFoot.y);
                float edge=smoothstep(.58,.61,r);
                float plate=1.-smoothstep(.35,.435,r);
                vec2 uv=offsetM*(1.+1.6*(.256-pFoot.y));
                float stoneValue=texture2D(stone,uv*.65).g;
                float tone=clamp(.83+1.45*stoneValue,.73,1.36);
                float toe=1.-smoothstep(.145,.21,pFoot.y);
                diffuseColor.rgb *= tone*(1.-.42*plate-.32*toe+.13*top*edge);
              }
            #endif
          #endif
        `,
          );
      };
      material.needsUpdate = true;
    }
  };
}

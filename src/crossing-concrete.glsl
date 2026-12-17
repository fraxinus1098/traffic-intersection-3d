// vNormalMapUv follows each surface in metres. Site UVs stay continuous
// through changes in grain direction and along the viewer's split.
#include <normal_fragment_maps>
vec2 siteM = vRoughnessMapUv * siteBoundsM.zw + siteBoundsM.xy;
// Fade with the eye, so the finish stays continuous between junctions.
float influence = streetFinish * (1. - smoothstep(14.,34.,length(vViewPosition)));
vec2 tile = vNormalMapUv * .5;
vec3 stone = texture2D(aggregateColor,tile).rgb;
vec3 relief = texture2D(aggregateRelief,tile).rgb;
// A second, sparse scale breaks up the otherwise repeated stone pattern.
// Neutralise the brown cast relative to the existing pavement.
vec2 broad = mat2(.8,.6,-.6,.8) * siteM * .073;
float coarse = textureLod(aggregateColor,broad,3.2).g;
float mottling = clamp((coarse - .16)*3.,-.32,.46);
vec3 grain = clamp(stone / vec3(.198,.161,.108),.12,3.);
float rough = clamp((relief.b - .525)*2.5,-.25,.32);
vec2 slope = (relief.rg - vec2(.494,.493)) * 2.;
#ifndef CROSSING_PAINT
  // Two pours per colour tile on each axis (finishes.ts). Keep the
  // unwrapped index, even across the plan origin and rotated walks.
  vec2 panel = vMapUv * 2.;
  vec2 cell = floor(panel);
  vec3 seed = fract((cell.xyx + vec3(17.,31.,53.)) * vec3(.1031,.1137,.0973));
  seed += dot(seed, seed.yzx + 19.19);
  vec3 batch = fract((seed.xxy + seed.yzz) * seed.zyx);
  // Suppress the repeating light/dark pairs in the base colour. Canvas
  // rows run down. Mix back to the generated finish beyond street range.
  float pairs = dot(1. - 2.*mod(cell,2.),vec2(.05,.03));
  float weight = streetFinish * (1. - smoothstep(20.,46.,length(vViewPosition)));
  float shade = .32*(batch.x-.5) - pairs;
  vec3 warmth = (batch.y-.5)*vec3(.075,.01,-.09);
  #ifndef CROSSING_ROAD
    weight *= .64;
  #endif
  diffuseColor.rgb *= 1. + weight*(shade + warmth);
#endif
#if defined(CROSSING_ROAD) || defined(CROSSING_PAINT)
  // Soft wheel paths, broken up by the underlying aggregate. No change
  // to marking coverage. Suppress the effect at shared curb edges.
  float track = 0.;
  for(int i=0;i<tracks.length();++i) {
    float across = abs(dot(tracks[i],vec3(siteM,1.)));
    float d = abs(across - .81 + .21*mottling);
    track = max(track,1.-smoothstep(.06,.53,d));
  }
  track *= clamp(.88 - mottling - .24*grain.g,.08,1.) * texelRoughness.a;
#endif
#ifdef CROSSING_ROAD
  // Centre sealant on the recessed texel, accounting for canvas Y.
  // Integrate the narrow strip over the pixel footprint at grazing angles.
  vec2 seam = panel - vec2(1.,-1.) / vec2(textureSize(map,0));
  vec2 delta = abs(fract(seam+.5)-.5);
  vec2 halfPixel = max(.5*fwidth(panel),vec2(.00001));
  // About 10 mm either side on 15 x 12 ft road panels.
  vec2 radius = vec2(.0022,.0027) * clamp(.97-mottling,.68,1.3);
  vec2 coverage = clamp((radius+halfPixel-delta)/(2.*halfPixel),vec2(0.),min(radius/halfPixel,1.));
  float seal = max(coverage.x,coverage.y);
  float shoulder = 1.-smoothstep(.002,.025,min(delta.x,delta.y));
  float stain = shoulder * clamp(.085-.38*mottling+.07*(1.-grain.g),.0,.27);
  // Occasional infill on one side of a joint. Break the feathered
  // edge with the aggregate rather than adding cracks or relief.
  vec2 local = fract(panel);
  vec2 offset = batch.y > .5 ? local : local.yx;
  offset.y = abs(offset.y - (.21 + .58*batch.x));
  float extent = max(offset.x*17.,offset.y*5.5) + .6*mottling + .07*(grain.g-1.);
  float repair = smoothstep(.72,.89,batch.z)*(1.-smoothstep(.74,1.,extent));
  float verge = (1. - texelRoughness.a) * (255./160.);
  float fleck = 1. - smoothstep(.35,.84,grain.g + mottling);
  float sediment = smoothstep(.28,.87,verge-.55*mottling) * verge;
  float dirt = verge * (.06 + .37 * fleck) + sediment * (.13 + .18*fleck);
  vec3 tint = mix(vec3(1.),grain,.27) * (1. + .64 * mottling);
  tint *= vec3(.95,.93,.91) - dirt * vec3(.82,.90,1.);
  diffuseColor.rgb *= mix(vec3(1.),tint*(1.-.29*track),influence);
  roughnessFactor = mix(roughnessFactor, clamp(.69 + rough + .21 * verge - .09*track,.46,1.), influence*.74);
  diffuseColor.rgb *= 1. - weight*(stain + .31*seal + repair*vec3(.19,.15,.11));
  float wear = .09*(batch.z-.28) + .09*shoulder + .12*repair + .08*sediment;
  roughnessFactor = mix(roughnessFactor,clamp(roughnessFactor + wear,.46,1.),weight);
  roughnessFactor = mix(roughnessFactor,.57,weight*seal);
  slope *= .98;
#elif defined(CROSSING_PAINT)
  // Vary the top coat without modifying coverage or drawing outlines.
  diffuseColor.rgb *= 1. + influence * clamp((grain.g-1.)*.13 + mottling*.22-.23*track,-.32,.06);
  roughnessFactor = mix(roughnessFactor,clamp(.41 + rough + mottling*.26 + .10*track,.27,.64),influence);
  slope *= .30;
#else
  vec3 tint = mix(vec3(1.),grain,.20) * (.97 + .50*mottling);
  diffuseColor.rgb *= mix(vec3(1.),tint,influence);
  roughnessFactor = mix(roughnessFactor,.78 + rough*.65,influence*.78);
  slope *= .73;
  #ifdef CROSSING_CURB
    // Side UVs start at .75 m. Roll the last 18 mm of the 6 in face
    // toward the sky. Only the shading normal changes.
    vec3 up = mat3(viewMatrix) * vec3(0.,1.,0.);
    float side = 1. - smoothstep(.1,.9,abs(dot(nonPerturbedNormal,up)));
    float height = vNormalMapUv.y - .75;
    float lip = smoothstep(.1344,.1524,height);
    float toe = 1. - smoothstep(.0,.084,height);
    normal = normalize(normal + up * (2.4*lip*side*influence));
    diffuseColor.rgb *= 1. + side*influence*(.21*lip - toe*(.36 - mottling));
  #endif
#endif
normal = normalize(normal + influence * (tbn[0]*slope.x + tbn[1]*slope.y));

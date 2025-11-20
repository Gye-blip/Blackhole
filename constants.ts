// GLSL Simplex Noise Chunk
export const NOISE_GLSL = `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

    // First corner
    vec3 i  = floor(v + dot(v, C.yyy) );
    vec3 x0 = v - i + dot(i, C.xxx) ;

    // Other corners
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min( g.xyz, l.zxy );
    vec3 i2 = max( g.xyz, l.zxy );

    //   x0 = x0 - 0.0 + 0.0 * C.xxx;
    //   x1 = x0 - i1  + 1.0 * C.xxx;
    //   x2 = x0 - i2  + 2.0 * C.xxx;
    //   x3 = x0 - 1.0 + 3.0 * C.xxx;
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
    vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y

    // Permutations
    i = mod289(i);
    vec4 p = permute( permute( permute(
               i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
             + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

    // Gradients: 7x7 points over a square, mapped onto an octahedron.
    // The ring size 17*17 = 289 is close to a multiple of 49 (49*6 = 294)
    float n_ = 0.142857142857; // 1.0/7.0
    vec3  ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)

    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4( x.xy, y.xy );
    vec4 b1 = vec4( x.zw, y.zw );

    //vec4 s0 = vec4(lessThan(b0,0.0))*2.0 - 1.0;
    //vec4 s1 = vec4(lessThan(b1,0.0))*2.0 - 1.0;
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);

    //Normalise gradients
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    // Mix final noise value
    vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 105.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                  dot(p2,x2), dot(p3,x3) ) );
  }
`;

export const AC_DISK_VERTEX = `
  varying vec2 vUv;
  varying vec3 vViewPosition;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vec4 mvPosition = viewMatrix * worldPosition;
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const AC_DISK_FRAGMENT = `
  uniform float uTime;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform float uRotationSpeed;
  uniform bool uDoppler;
  uniform vec3 uCameraPos;

  varying vec2 vUv;
  varying vec3 vWorldPosition;

  ${NOISE_GLSL}

  // Color Mapping: Blackbody approximation
  // Tuned for "Interstellar" look: Warmer, golden/white inner, reddish outer
  vec3 getBlackbodyColor(float t) {
    // t is 0.0 (hot/inner) to 1.0 (cold/outer)
    
    // Inner: Blindingly bright, slightly golden white
    vec3 hot = vec3(1.0, 0.95, 0.8) * 4.0; 
    
    // Mid: Classic accretion orange/gold
    vec3 mid = vec3(1.0, 0.6, 0.2) * 2.0; 
    
    // Outer: Deep red/orange, fading out
    vec3 cold = vec3(0.8, 0.1, 0.05) * 0.5; 
    
    vec3 col = mix(hot, mid, smoothstep(0.0, 0.4, t));
    col = mix(col, cold, smoothstep(0.4, 1.0, t));
    return col;
  }

  void main() {
    // Convert UV to polar coordinates centered at 0.5, 0.5
    vec2 centered = vUv - 0.5;
    float r = length(centered) * 2.0 * uOuterRadius; // Scale to world units
    
    // Strict discard
    if(r < uInnerRadius || r > uOuterRadius) discard;

    // Normalized radius (0.0 at inner, 1.0 at outer)
    float normR = (r - uInnerRadius) / (uOuterRadius - uInnerRadius);

    // Keplerian Velocity Profile: v ~ 1/sqrt(r)
    float velocity = uRotationSpeed * sqrt(uInnerRadius / r); 
    
    // Rotation Angle
    float angle = atan(centered.y, centered.x);
    float rotationOffset = uTime * (velocity * 8.0); // Faster visual rotation for drama
    
    // Procedural Noise for Gas Turbulence
    // Higher contrast noise for "chunks" of gas
    float noiseVal = snoise(vec3(r * 1.5, angle * 4.0 + rotationOffset, uTime * 0.2));
    float detailNoise = snoise(vec3(r * 8.0, angle * 20.0 + rotationOffset, uTime * 0.5));
    
    float structure = 0.4 + 0.6 * noiseVal; // More contrast in structure
    structure += 0.3 * detailNoise;

    // Base Emission
    vec3 emissionColor = getBlackbodyColor(normR);
    
    // Add dark lanes in the turbulence
    emissionColor *= smoothstep(-0.2, 0.6, structure); 
    
    // --- RELATIVISTIC EFFECTS ---
    
    float boost = 1.0;
    
    if (uDoppler) {
        vec3 diskNormal = vec3(0.0, 0.0, 1.0); 
        vec3 radialDir = normalize(vWorldPosition);
        vec3 tangentDir = cross(diskNormal, radialDir); 
        
        vec3 viewDir = normalize(uCameraPos - vWorldPosition);
        
        float cosTheta = dot(tangentDir, viewDir);
        float beta = velocity * 0.95; // Closer to c for extreme effect
        
        // Relativistic Beaming
        float dopplerFactor = 1.0 / (1.0 - beta * cosTheta);
        
        // Boost intensity on approaching side
        boost = pow(dopplerFactor, 3.5); 
        
        // Redshift/Blueshift
        if (cosTheta > 0.0) {
           // Blueshift: make it whiter/bluer and much brighter
           emissionColor.b *= 1.0 + (cosTheta * 0.5);
           emissionColor *= 1.0 + (cosTheta * 0.2); // General brightness increase
        } else {
           // Redshift: dim it significantly and shift red
           emissionColor.r *= 1.0 + (abs(cosTheta) * 0.5);
           emissionColor.g *= 0.5; 
           emissionColor.b *= 0.2;
           boost *= 0.5; // Dim receding side more aggressively
        }
    }

    // Alpha Handling - Sharp edges for "Interstellar" look
    float alpha = 1.0;
    
    // Very sharp inner edge cut
    alpha *= smoothstep(uInnerRadius, uInnerRadius + 0.05, r);
    
    // Smooth but distinct outer fade
    alpha *= smoothstep(uOuterRadius, uOuterRadius - 2.0, r);

    // Apply structure to alpha too for gaseous transparency
    alpha *= smoothstep(0.1, 0.9, structure);

    gl_FragColor = vec4(emissionColor * boost, alpha);
  }
`;

export const STARFIELD_VERTEX = `
  uniform float uMass;
  uniform float uLensingIntensity;
  
  varying float vIntensity;

  void main() {
    vec3 pos = position;
    
    // Gravitational Lensing Approximation for Background Stars
    
    float dist = length(pos.xy); 
    float rs = 2.0 * uMass; 
    
    if (dist > 0.1) {
        float deflection = (4.0 * rs / dist) * uLensingIntensity;
        deflection = min(deflection, dist * 0.9);
        vec2 offset = -normalize(pos.xy) * deflection * 0.5; 
        pos.xy += offset;
    }
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = (120.0 / -mvPosition.z); // Slightly larger stars
    
    // Sharp cutoff near shadow
    float apparentRadius = length(pos.xy);
    // Hard cut at shadow radius to prevent stars appearing inside
    vIntensity = smoothstep(rs * 2.6, rs * 2.8, apparentRadius); 
  }
`;

export const STARFIELD_FRAGMENT = `
  varying float vIntensity;
  
  void main() {
    if (length(gl_PointCoord - vec2(0.5)) > 0.5) discard;
    // Dimmer stars to not compete with the disk
    gl_FragColor = vec4(0.8, 0.9, 1.0, vIntensity * 0.8);
  }
`;
const SIM_RESOLUTION = 128;
const DYE_RESOLUTION = 1024;
const DENSITY_DISSIPATION = 1;
const VELOCITY_DISSIPATION = 0.2;
const PRESSURE = 0.8;
const PRESSURE_ITERATIONS = 20;
const CURL = 30;
const SPLAT_RADIUS = 0.25;
const SPLAT_FORCE = 6000;
const BLOOM_INTENSITY = 0.8;
const BLOOM_THRESHOLD = 0.6;
const BLOOM_SOFT_KNEE = 0.7;
const SUNRAYS_WEIGHT = 1;

const BASE_VERTEX = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 uTexelSize;
  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(uTexelSize.x, 0.0);
    vR = vUv + vec2(uTexelSize.x, 0.0);
    vT = vUv + vec2(0.0, uTexelSize.y);
    vB = vUv - vec2(0.0, uTexelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const COPY_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  void main () {
    gl_FragColor = texture2D(uTexture, vUv);
  }
`;

const CLEAR_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uValue;
  void main () {
    gl_FragColor = uValue * texture2D(uTexture, vUv);
  }
`;

const SPLAT_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float uAspectRatio;
  uniform vec3 uColor;
  uniform vec2 uPoint;
  uniform float uRadius;
  void main () {
    vec2 p = vUv - uPoint;
    p.x *= uAspectRatio;
    vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`;

const ADVECTION_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 uTexelSize;
  uniform float uDt;
  uniform float uDissipation;
  void main () {
    vec2 coord = vUv - uDt * texture2D(uVelocity, vUv).xy * uTexelSize;
    vec4 result = texture2D(uSource, coord);
    float decay = 1.0 + uDissipation * uDt;
    gl_FragColor = result / decay;
  }
`;

const DIVERGENCE_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x;
    if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y;
    if (vB.y < 0.0) B = -C.y;
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const CURL_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurlTexture;
  uniform float uCurl;
  uniform float uDt;
  void main () {
    float L = texture2D(uCurlTexture, vL).x;
    float R = texture2D(uCurlTexture, vR).x;
    float T = texture2D(uCurlTexture, vT).x;
    float B = texture2D(uCurlTexture, vB).x;
    float C = texture2D(uCurlTexture, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= uCurl * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity += force * uDt;
    velocity = min(max(velocity, -1000.0), 1000.0);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const PRESSURE_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main () {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const BLOOM_PREFILTER_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform vec3 uCurve;
  uniform float uThreshold;
  void main () {
    vec3 c = texture2D(uTexture, vUv).rgb;
    float br = max(c.r, max(c.g, c.b));
    float rq = clamp(br - uCurve.x, 0.0, uCurve.y);
    rq = uCurve.z * rq * rq;
    c *= max(rq, br - uThreshold) / max(br, 0.0001);
    gl_FragColor = vec4(c, 1.0);
  }
`;

const BLOOM_BLUR_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform vec2 uTexelSize;
  void main () {
    vec3 sum = texture2D(uTexture, vUv).rgb * 0.227027;
    sum += texture2D(uTexture, vUv + vec2(uTexelSize.x * 1.384615, uTexelSize.y * 1.384615)).rgb * 0.316216;
    sum += texture2D(uTexture, vUv - vec2(uTexelSize.x * 1.384615, uTexelSize.y * 1.384615)).rgb * 0.316216;
    sum += texture2D(uTexture, vUv + vec2(uTexelSize.x * 3.230769, uTexelSize.y * 3.230769)).rgb * 0.070270;
    sum += texture2D(uTexture, vUv - vec2(uTexelSize.x * 3.230769, uTexelSize.y * 3.230769)).rgb * 0.070270;
    gl_FragColor = vec4(sum, 1.0);
  }
`;

const BLOOM_FINAL_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform float uIntensity;
  void main () {
    vec4 sum = texture2D(uTexture, vL);
    sum += texture2D(uTexture, vR);
    sum += texture2D(uTexture, vT);
    sum += texture2D(uTexture, vB);
    gl_FragColor = sum * 0.25 * uIntensity;
  }
`;

const SUNRAYS_MASK_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  void main () {
    vec4 c = texture2D(uTexture, vUv);
    float brightness = max(c.r, max(c.g, c.b));
    float mask = 1.0 - min(max(brightness * 20.0, 0.0), 0.8);
    gl_FragColor = vec4(mask, 0.0, 0.0, 1.0);
  }
`;

const SUNRAYS_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uWeight;
  void main () {
    float density = 0.3;
    float decay = 0.95;
    float exposure = 0.7;
    vec2 coord = vUv;
    vec2 dir = (vUv - 0.5) * density / 16.0;
    float illuminationDecay = 1.0;
    float color = texture2D(uTexture, vUv).r;
    for (int i = 0; i < 16; i += 1) {
      coord -= dir;
      color += texture2D(uTexture, coord).r * illuminationDecay * uWeight;
      illuminationDecay *= decay;
    }
    gl_FragColor = vec4(color * exposure, 0.0, 0.0, 1.0);
  }
`;

const BLUR_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform vec2 uTexelSize;
  void main () {
    vec4 sum = texture2D(uTexture, vUv - uTexelSize) * 0.29411764;
    sum += texture2D(uTexture, vUv) * 0.4117647;
    sum += texture2D(uTexture, vUv + uTexelSize) * 0.29411764;
    gl_FragColor = sum;
  }
`;

const DISPLAY_FRAGMENT = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform sampler2D uBloom;
  uniform sampler2D uSunrays;
  uniform vec2 uTexelSize;
  uniform float uLightBoost;
  vec3 linearToGamma (vec3 color) {
    color = max(color, vec3(0.0));
    return max(1.055 * pow(color, vec3(0.416666667)) - 0.055, vec3(0.0));
  }
  void main () {
    vec3 c = texture2D(uTexture, vUv).rgb;
    vec3 lc = texture2D(uTexture, vL).rgb;
    vec3 rc = texture2D(uTexture, vR).rgb;
    vec3 tc = texture2D(uTexture, vT).rgb;
    vec3 bc = texture2D(uTexture, vB).rgb;
    float dx = length(rc) - length(lc);
    float dy = length(tc) - length(bc);
    vec3 n = normalize(vec3(dx, dy, length(uTexelSize)));
    float diffuse = clamp(dot(n, vec3(0.0, 0.0, 1.0)) + 0.7, 0.7, 1.0);
    c *= diffuse;
    vec3 bloom = texture2D(uBloom, vUv).rgb;
    float sunrays = texture2D(uSunrays, vUv).r;
    c *= sunrays;
    bloom *= sunrays;
    bloom = linearToGamma(bloom);
    c += bloom;
    c *= uLightBoost;
    float a = max(c.r, max(c.g, c.b));
    gl_FragColor = vec4(c, a);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(info || "Shader compile failed");
  }
  return shader;
}

function createProgram(gl, fragmentSource) {
  const program = gl.createProgram();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, BASE_VERTEX);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Program link failed");
  }

  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i += 1) {
    const info = gl.getActiveUniform(program, i);
    uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }

  return {
    uniforms,
    bind() {
      gl.useProgram(program);
    },
  };
}

const BRAND_PINK = { r: 255 / 255, g: 127 / 255, b: 192 / 255 };
const BRAND_ORANGE = { r: 255 / 255, g: 129 / 255, b: 62 / 255 };

function nextColor() {
  const mix = Math.random();
  return {
    r: (BRAND_PINK.r + (BRAND_ORANGE.r - BRAND_PINK.r) * mix) * 0.34,
    g: (BRAND_PINK.g + (BRAND_ORANGE.g - BRAND_PINK.g) * mix) * 0.34,
    b: (BRAND_PINK.b + (BRAND_ORANGE.b - BRAND_PINK.b) * mix) * 0.34,
  };
}

function isPointerOverAuthCard(clientX, clientY, target) {
  if (target instanceof Element && target.closest("[data-auth-card]")) {
    return true;
  }

  const cards = document.querySelectorAll("[data-auth-card]");
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    if (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    ) {
      return true;
    }
  }
  return false;
}

export function createAuthFluid(canvas, getIsDark) {
  const params = {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
  };

  const gl =
    canvas.getContext("webgl2", params) || canvas.getContext("webgl", params);
  if (!gl) {
    throw new Error("WebGL is not available");
  }

  const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
  let halfFloatTexType = gl.HALF_FLOAT;
  let supportLinearFiltering = true;

  if (isWebGL2) {
    gl.getExtension("EXT_color_buffer_float");
    supportLinearFiltering = Boolean(gl.getExtension("OES_texture_float_linear"));
  } else {
    const halfFloat = gl.getExtension("OES_texture_half_float");
    if (!halfFloat) {
      throw new Error("Half float textures are not available");
    }
    halfFloatTexType = halfFloat.HALF_FLOAT_OES;
    supportLinearFiltering = Boolean(gl.getExtension("OES_texture_half_float_linear"));
  }

  gl.clearColor(0, 0, 0, 0);

  const supportRenderTextureFormat = (internalFormat, format, type) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    return status === gl.FRAMEBUFFER_COMPLETE;
  };

  const getSupportedFormat = (internalFormat, format, type) => {
    if (!supportRenderTextureFormat(internalFormat, format, type)) {
      if (isWebGL2 && internalFormat === gl.R16F) {
        return getSupportedFormat(gl.RG16F, gl.RG, type);
      }
      if (isWebGL2 && internalFormat === gl.RG16F) {
        return getSupportedFormat(gl.RGBA16F, gl.RGBA, type);
      }
      return null;
    }
    return { internalFormat, format };
  };

  let formatRGBA;
  let formatRG;
  let formatR;
  if (isWebGL2) {
    formatRGBA = getSupportedFormat(gl.RGBA16F, gl.RGBA, halfFloatTexType);
    formatRG = getSupportedFormat(gl.RG16F, gl.RG, halfFloatTexType);
    formatR = getSupportedFormat(gl.R16F, gl.RED, halfFloatTexType);
  } else {
    formatRGBA = getSupportedFormat(gl.RGBA, gl.RGBA, halfFloatTexType);
    formatRG = formatRGBA;
    formatR = formatRGBA;
  }

  if (!formatRGBA) {
    throw new Error("Renderable float textures are not available");
  }
  if (!formatRG) formatRG = formatRGBA;
  if (!formatR) formatR = formatRGBA;

  const dyeResolution = supportLinearFiltering ? DYE_RESOLUTION : 512;

  const copyProgram = createProgram(gl, COPY_FRAGMENT);
  const clearProgram = createProgram(gl, CLEAR_FRAGMENT);
  const splatProgram = createProgram(gl, SPLAT_FRAGMENT);
  const advectionProgram = createProgram(gl, ADVECTION_FRAGMENT);
  const divergenceProgram = createProgram(gl, DIVERGENCE_FRAGMENT);
  const curlProgram = createProgram(gl, CURL_FRAGMENT);
  const vorticityProgram = createProgram(gl, VORTICITY_FRAGMENT);
  const pressureProgram = createProgram(gl, PRESSURE_FRAGMENT);
  const gradientProgram = createProgram(gl, GRADIENT_FRAGMENT);
  const bloomPrefilterProgram = createProgram(gl, BLOOM_PREFILTER_FRAGMENT);
  const bloomBlurProgram = createProgram(gl, BLOOM_BLUR_FRAGMENT);
  const bloomFinalProgram = createProgram(gl, BLOOM_FINAL_FRAGMENT);
  const sunraysMaskProgram = createProgram(gl, SUNRAYS_MASK_FRAGMENT);
  const sunraysProgram = createProgram(gl, SUNRAYS_FRAGMENT);
  const blurProgram = createProgram(gl, BLUR_FRAGMENT);
  const displayProgram = createProgram(gl, DISPLAY_FRAGMENT);

  const blit = (() => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    const elementBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    return (target) => {
      if (target == null) {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };
  })();

  const createFBO = (w, h, internalFormat, format, type, filter) => {
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);

    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        return id;
      },
    };
  };

  const createDoubleFBO = (w, h, internalFormat, format, type, filter) => {
    let fbo1 = createFBO(w, h, internalFormat, format, type, filter);
    let fbo2 = createFBO(w, h, internalFormat, format, type, filter);
    return {
      width: w,
      height: h,
      texelSizeX: fbo1.texelSizeX,
      texelSizeY: fbo1.texelSizeY,
      get read() {
        return fbo1;
      },
      set read(value) {
        fbo1 = value;
      },
      get write() {
        return fbo2;
      },
      set write(value) {
        fbo2 = value;
      },
      swap() {
        const temp = fbo1;
        fbo1 = fbo2;
        fbo2 = temp;
      },
    };
  };

  const resizeFBO = (target, w, h, internalFormat, format, type, filter) => {
    const next = createFBO(w, h, internalFormat, format, type, filter);
    copyProgram.bind();
    gl.uniform1i(copyProgram.uniforms.uTexture, target.attach(0));
    blit(next);
    return next;
  };

  const resizeDoubleFBO = (target, w, h, internalFormat, format, type, filter) => {
    if (target.width === w && target.height === h) return target;
    target.read = resizeFBO(target.read, w, h, internalFormat, format, type, filter);
    target.write = createFBO(w, h, internalFormat, format, type, filter);
    target.width = w;
    target.height = h;
    target.texelSizeX = 1 / w;
    target.texelSizeY = 1 / h;
    return target;
  };

  const getResolution = (resolution) => {
    let aspectRatio = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (aspectRatio < 1) aspectRatio = 1 / aspectRatio;
    const min = Math.round(resolution);
    const max = Math.round(resolution * aspectRatio);
    if (gl.drawingBufferWidth > gl.drawingBufferHeight) {
      return { width: max, height: min };
    }
    return { width: min, height: max };
  };

  let dye;
  let velocity;
  let divergence;
  let curl;
  let pressure;
  let bloom;
  let bloomFramebuffers = [];
  let sunrays;
  let sunraysTemp;

  const initBloomFramebuffers = () => {
    const res = getResolution(256);
    const filtering = supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
    bloom = createFBO(
      res.width,
      res.height,
      formatRGBA.internalFormat,
      formatRGBA.format,
      halfFloatTexType,
      filtering,
    );
    bloomFramebuffers = [];
    for (let i = 0; i < 8; i += 1) {
      const width = res.width >> (i + 1);
      const height = res.height >> (i + 1);
      if (width < 2 || height < 2) break;
      bloomFramebuffers.push(
        createFBO(
          width,
          height,
          formatRGBA.internalFormat,
          formatRGBA.format,
          halfFloatTexType,
          filtering,
        ),
      );
    }

    const sunRes = getResolution(196);
    sunrays = createFBO(
      sunRes.width,
      sunRes.height,
      formatR.internalFormat,
      formatR.format,
      halfFloatTexType,
      filtering,
    );
    sunraysTemp = createFBO(
      sunRes.width,
      sunRes.height,
      formatR.internalFormat,
      formatR.format,
      halfFloatTexType,
      filtering,
    );
  };

  const initFramebuffers = () => {
    const simRes = getResolution(SIM_RESOLUTION);
    const dyeRes = getResolution(dyeResolution);
    const texType = halfFloatTexType;
    const filtering = supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    dye = dye
      ? resizeDoubleFBO(dye, dyeRes.width, dyeRes.height, formatRGBA.internalFormat, formatRGBA.format, texType, filtering)
      : createDoubleFBO(dyeRes.width, dyeRes.height, formatRGBA.internalFormat, formatRGBA.format, texType, filtering);

    velocity = velocity
      ? resizeDoubleFBO(velocity, simRes.width, simRes.height, formatRG.internalFormat, formatRG.format, texType, filtering)
      : createDoubleFBO(simRes.width, simRes.height, formatRG.internalFormat, formatRG.format, texType, filtering);

    divergence = createFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, texType, gl.NEAREST);
    curl = createFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, texType, gl.NEAREST);
    pressure = createDoubleFBO(simRes.width, simRes.height, formatR.internalFormat, formatR.format, texType, gl.NEAREST);
    initBloomFramebuffers();
  };

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width * Math.min(window.devicePixelRatio || 1, 2)));
    const height = Math.max(1, Math.floor(rect.height * Math.min(window.devicePixelRatio || 1, 2)));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      return true;
    }
    return false;
  };

  const splat = (x, y, dx, dy, color) => {
    gl.viewport(0, 0, velocity.width, velocity.height);
    splatProgram.bind();
    gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(splatProgram.uniforms.uAspectRatio, canvas.width / canvas.height);
    gl.uniform2f(splatProgram.uniforms.uPoint, x, y);
    gl.uniform3f(splatProgram.uniforms.uColor, dx, dy, 0);
    let radius = SPLAT_RADIUS / 100;
    if (canvas.width / canvas.height > 1) radius *= canvas.width / canvas.height;
    gl.uniform1f(splatProgram.uniforms.uRadius, radius);
    blit(velocity.write);
    velocity.swap();

    gl.viewport(0, 0, dye.width, dye.height);
    gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0));
    gl.uniform3f(splatProgram.uniforms.uColor, color.r, color.g, color.b);
    blit(dye.write);
    dye.swap();
  };

  const applyBloom = (source, destination) => {
    if (bloomFramebuffers.length < 2) return;
    const knee = BLOOM_THRESHOLD * BLOOM_SOFT_KNEE + 0.0001;
    bloomPrefilterProgram.bind();
    gl.uniform3f(bloomPrefilterProgram.uniforms.uCurve, BLOOM_THRESHOLD - knee, knee * 2, 0.25 / knee);
    gl.uniform1f(bloomPrefilterProgram.uniforms.uThreshold, BLOOM_THRESHOLD);
    gl.uniform1i(bloomPrefilterProgram.uniforms.uTexture, source.attach(0));
    blit(bloomFramebuffers[0]);

    bloomBlurProgram.bind();
    let last = bloomFramebuffers[0];
    for (let i = 1; i < bloomFramebuffers.length; i += 1) {
      const dest = bloomFramebuffers[i];
      gl.uniform2f(bloomBlurProgram.uniforms.uTexelSize, last.texelSizeX, last.texelSizeY);
      gl.uniform1i(bloomBlurProgram.uniforms.uTexture, last.attach(0));
      blit(dest);
      last = dest;
    }

    gl.blendFunc(gl.ONE, gl.ONE);
    gl.enable(gl.BLEND);
    for (let i = bloomFramebuffers.length - 2; i >= 0; i -= 1) {
      const base = bloomFramebuffers[i];
      gl.uniform2f(bloomBlurProgram.uniforms.uTexelSize, last.texelSizeX, last.texelSizeY);
      gl.uniform1i(bloomBlurProgram.uniforms.uTexture, last.attach(0));
      gl.viewport(0, 0, base.width, base.height);
      blit(base);
      last = base;
    }
    gl.disable(gl.BLEND);

    bloomFinalProgram.bind();
    gl.uniform2f(bloomFinalProgram.uniforms.uTexelSize, last.texelSizeX, last.texelSizeY);
    gl.uniform1i(bloomFinalProgram.uniforms.uTexture, last.attach(0));
    gl.uniform1f(bloomFinalProgram.uniforms.uIntensity, BLOOM_INTENSITY);
    blit(destination);
  };

  const applySunrays = (source, mask, destination) => {
    gl.disable(gl.BLEND);
    sunraysMaskProgram.bind();
    gl.uniform1i(sunraysMaskProgram.uniforms.uTexture, source.attach(0));
    blit(mask);

    sunraysProgram.bind();
    gl.uniform1f(sunraysProgram.uniforms.uWeight, SUNRAYS_WEIGHT);
    gl.uniform1i(sunraysProgram.uniforms.uTexture, mask.attach(0));
    blit(destination);

    blurProgram.bind();
    gl.uniform2f(blurProgram.uniforms.uTexelSize, destination.texelSizeX, 0);
    gl.uniform1i(blurProgram.uniforms.uTexture, destination.attach(0));
    blit(sunraysTemp);
    gl.uniform2f(blurProgram.uniforms.uTexelSize, 0, destination.texelSizeY);
    gl.uniform1i(blurProgram.uniforms.uTexture, sunraysTemp.attach(0));
    blit(destination);
  };

  const step = (dt) => {
    gl.disable(gl.BLEND);

    curlProgram.bind();
    gl.uniform2f(curlProgram.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    vorticityProgram.bind();
    gl.uniform2f(vorticityProgram.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(vorticityProgram.uniforms.uCurlTexture, curl.attach(1));
    gl.uniform1f(vorticityProgram.uniforms.uCurl, CURL);
    gl.uniform1f(vorticityProgram.uniforms.uDt, dt);
    blit(velocity.write);
    velocity.swap();

    divergenceProgram.bind();
    gl.uniform2f(divergenceProgram.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    clearProgram.bind();
    gl.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(clearProgram.uniforms.uValue, PRESSURE);
    blit(pressure.write);
    pressure.swap();

    pressureProgram.bind();
    gl.uniform2f(pressureProgram.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
    for (let i = 0; i < PRESSURE_ITERATIONS; i += 1) {
      gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    gradientProgram.bind();
    gl.uniform2f(gradientProgram.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(gradientProgram.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(gradientProgram.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    advectionProgram.bind();
    gl.uniform2f(advectionProgram.uniforms.uTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advectionProgram.uniforms.uSource, velocity.read.attach(0));
    gl.uniform1f(advectionProgram.uniforms.uDt, dt);
    gl.uniform1f(advectionProgram.uniforms.uDissipation, VELOCITY_DISSIPATION);
    blit(velocity.write);
    velocity.swap();

    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1));
    gl.uniform1f(advectionProgram.uniforms.uDissipation, DENSITY_DISSIPATION);
    blit(dye.write);
    dye.swap();
  };

  const render = () => {
    applyBloom(dye.read, bloom);
    applySunrays(dye.read, dye.write, sunrays);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.BLEND);
    displayProgram.bind();
    gl.uniform2f(
      displayProgram.uniforms.uTexelSize,
      1 / gl.drawingBufferWidth,
      1 / gl.drawingBufferHeight,
    );
    gl.uniform1i(displayProgram.uniforms.uTexture, dye.read.attach(0));
    gl.uniform1i(displayProgram.uniforms.uBloom, bloom.attach(1));
    gl.uniform1i(displayProgram.uniforms.uSunrays, sunrays.attach(2));
    gl.uniform1f(displayProgram.uniforms.uLightBoost, getIsDark() ? 1.05 : 1.15);
    blit(null);
    gl.disable(gl.BLEND);
  };

  const pointer = {
    x: 0,
    y: 0,
    dx: 0,
    dy: 0,
    moved: false,
    tracking: false,
    down: false,
    color: nextColor(),
  };

  const correctDeltaX = (delta) => {
    const aspectRatio = canvas.width / canvas.height;
    if (aspectRatio < 1) delta *= aspectRatio;
    return delta;
  };

  const correctDeltaY = (delta) => {
    const aspectRatio = canvas.width / canvas.height;
    if (aspectRatio > 1) delta /= aspectRatio;
    return delta;
  };

  const updatePointer = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = 1 - (clientY - rect.top) / rect.height;
    if (!pointer.tracking) {
      pointer.tracking = true;
      pointer.x = x;
      pointer.y = y;
      pointer.dx = 0;
      pointer.dy = 0;
      pointer.moved = false;
      return;
    }
    pointer.dx = correctDeltaX(x - pointer.x) * SPLAT_FORCE;
    pointer.dy = correctDeltaY(y - pointer.y) * SPLAT_FORCE;
    pointer.x = x;
    pointer.y = y;
    pointer.moved = Math.abs(pointer.dx) > 0 || Math.abs(pointer.dy) > 0;
  };

  const handlePointerMove = (event) => {
    if (isPointerOverAuthCard(event.clientX, event.clientY, event.target)) {
      pointer.tracking = false;
      pointer.moved = false;
      return;
    }
    updatePointer(event.clientX, event.clientY);
    if (!pointer.moved) return;
    pointer.moved = false;
    splat(pointer.x, pointer.y, pointer.dx, pointer.dy, pointer.color);
  };

  const handlePointerDown = (event) => {
    if (event.button != null && event.button !== 0) return;
    if (isPointerOverAuthCard(event.clientX, event.clientY, event.target)) {
      pointer.tracking = false;
      pointer.down = false;
      return;
    }
    pointer.down = true;
    pointer.tracking = true;
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / rect.width;
    pointer.y = 1 - (event.clientY - rect.top) / rect.height;
    pointer.color = nextColor();
    const color = {
      r: pointer.color.r * 1.7,
      g: pointer.color.g * 1.7,
      b: pointer.color.b * 1.7,
    };
    splat(pointer.x, pointer.y, 1000 * (Math.random() - 0.5), 1000 * (Math.random() - 0.5), color);
  };

  const handlePointerUp = () => {
    pointer.down = false;
  };

  const handlePointerLeave = () => {
    pointer.tracking = false;
    pointer.down = false;
  };

  let lastTime = performance.now();
  let frameId = 0;
  let running = true;
  let colorTimer = 0;

  const tick = (now) => {
    if (!running) return;
    const dt = Math.min((now - lastTime) / 1000, 0.016666);
    lastTime = now;

    if (resizeCanvas() || !dye) initFramebuffers();

    colorTimer += dt * 10;
    if (colorTimer >= 1) {
      colorTimer %= 1;
      pointer.color = nextColor();
    }

    try {
      step(dt);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      render();
    } catch (error) {
      console.error("Auth fluid frame failed:", error);
    }
    frameId = window.requestAnimationFrame(tick);
  };

  resizeCanvas();
  initFramebuffers();
  frameId = window.requestAnimationFrame(tick);
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerdown", handlePointerDown, { passive: true });
  window.addEventListener("pointerup", handlePointerUp, { passive: true });
  document.documentElement.addEventListener("mouseleave", handlePointerLeave);

  return {
    destroy() {
      running = false;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.documentElement.removeEventListener("mouseleave", handlePointerLeave);
    },
  };
}

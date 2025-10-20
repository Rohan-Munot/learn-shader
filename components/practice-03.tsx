import { useEffect, useRef } from "react";
const Practice03 = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl");
    if (!gl) {
      console.error("WebGL not supported");
      return;
    }

    const vertexShaderSource = `
    attribute vec2 a_position;
    void main() {
      gl_Position = vec4(a_position, 0.5, 1.0);
    }
    `;

    const fragmentShaderSource = `
precision mediump float;

uniform vec2 u_resolution;
uniform float u_time;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);

  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));

  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

float fbm(vec2 st) {
    float value = 0.0;
    float amplitude = 0.5;
    
    // This loop adds layers of noise, called "octaves"
    for (int i = 0; i < 4; i++) {
        value += amplitude * noise(st);
        st *= 2.0;       // Make the next layer more detailed (higher frequency)
        amplitude *= 0.5; // Make the next layer less intense
    }
    return value;
}
// Place this AFTER your fbm function, but BEFORE main
vec2 curl(vec2 p) {
    const float e = 0.01; // A very small offset
    
    // Get the noise value at four points around our current position
    float n1 = fbm(vec2(p.x, p.y + e));
    float n2 = fbm(vec2(p.x, p.y - e));
    float n3 = fbm(vec2(p.x + e, p.y));
    float n4 = fbm(vec2(p.x - e, p.y));

    // Calculate the difference between these points to find the "slope"
    float x = n1 - n2;
    float y = n3 - n4;
    
    return vec2(x, y); // Return the direction vector
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;

  // Faster vertical motion
  uv.y += cos(u_time * 0.6) * 0.15;

  // Faster evolving noise
  float n = fbm(uv * 3.0 + u_time * 0.3);
  n = smoothstep(0.2, 0.8, n);
  vec2 curl_noise = curl(uv);
    vec2 distorted_uv = vec2(uv.x + curl_noise.x * 0.1, uv.y + curl_noise.y * 0.1);
  // Sunrise / sunset gradient
  vec3 topColor = vec3(0.2, 0.0, 0.4);
  vec3 midColor = vec3(1.0, 0.5, 0.2);
  vec3 bottomColor = vec3(1.0, 0.8, 0.6);

  vec3 gradient = mix(bottomColor, midColor, distorted_uv.y);
  gradient = mix(gradient, topColor, pow(uv.y, 2.0));

  vec3 color = gradient + n * 0.25;

  gl_FragColor = vec4(color, 1.0);
}
`;

    function createShader(
      gl: WebGLRenderingContext,
      type: GLenum,
      source: string
    ) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader as WebGLShader, source);
      gl.compileShader(shader as WebGLShader);
      return shader;
    }

    const vertexShader = createShader(
      gl as WebGLRenderingContext,
      gl.VERTEX_SHADER,
      vertexShaderSource
    );
    const fragmentShader = createShader(
      gl as WebGLRenderingContext,
      gl.FRAGMENT_SHADER,
      fragmentShaderSource
    );

    function createProgram(
      gl: WebGLRenderingContext,
      vertexShader: WebGLShader,
      fragmentShader: WebGLShader
    ) {
      const program = gl.createProgram();
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      return program;
    }
    const program = createProgram(
      gl as WebGLRenderingContext,
      vertexShader as WebGLShader,
      fragmentShader as WebGLShader
    );

    const positionAttributeLocation = gl.getAttribLocation(
      program,
      "a_position"
    );

    const positionBuffer = gl.createBuffer();
    const resolutionUniformLocation = gl.getUniformLocation(
      program,
      "u_resolution"
    );
    const timeUniformLocation = gl.getUniformLocation(program, "u_time");
    const startTime = Date.now();
    function render() {
      // --- Drawing commands from before ---
      const currentTime = (Date.now() - startTime) * 0.001;
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.useProgram(program);
      gl.enableVertexAttribArray(positionAttributeLocation);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.vertexAttribPointer(
        positionAttributeLocation,
        2,
        gl.FLOAT,
        false,
        0,
        0
      );

      // NEW: Update the uniform's value on the GPU
      gl.uniform2f(
        resolutionUniformLocation,
        gl.canvas.width,
        gl.canvas.height
      );
      gl.uniform1f(timeUniformLocation, currentTime);

      // Draw the shape
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Ask the browser to call this render function again on the next frame
      requestAnimationFrame(render);
    }

    // Start the loop
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

    // // The four corners of our rectangle in Clip Space
    const positions = [
      -1,
      -1, // bottom-left
      1,
      -1, // bottom-right
      -1,
      1, // top-left
      1,
      1, // top-right
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    render();
  }, []);
  return (
    <div className="w-full h-screen flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width="800"
        height="600"
        className="w-full h-full"
      />
    </div>
  );
};

export default Practice03;

import { useEffect, useRef } from "react";
const Practice02 = () => {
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

    void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;
      // Use the horizontal position (uv.x) to control the red channel
      float red = uv.x;

      // Use the vertical position (uv.y) to control the green channel
      float green = uv.y;
      float pulse = sin(u_time * 2.0) * 0.5 + 0.5;

            // Apply the pulse to the blue channel
            float blue = pulse + 0.1;

            // Optional: You can also modulate the other channels
            red *= pulse + 0.5;
            green *= pulse - 0.5;
      gl_FragColor = vec4(red, green, blue, 1.0);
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

export default Practice02;

import { useEffect, useRef } from "react";
const Practice01 = () => {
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
    uniform float u_time;
    void main() {
      // Animate colors using sine waves based on time
      float r = sin(u_time) * 0.5 + 0.5;
      float g = cos(u_time + 2.0) * 0.5 + 0.5;
      float b = sin(u_time + 4.0) * 0.5 + 0.5;
      gl_FragColor = vec4(r, g, b, 1.0);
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
    const timeUniformLocation = gl.getUniformLocation(program, "u_time");
    let startTime = Date.now();
    function render() {
      // Calculate how much time has passed
      const currentTime = (Date.now() - startTime) * 0.001; // in seconds

      // --- Drawing commands from before ---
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
      0.6,
      -0.4, // bottom-right
      -1,
      1, // top-left
      1,
      1, // top-right
    ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    render();

    // // 4. DRAW THE SCENE
    // // Tell WebGL how to pull the data out of the buffer
    // gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    // gl.clearColor(0, 0, 0, 0);
    // gl.clear(gl.COLOR_BUFFER_BIT);

    // gl.useProgram(program);
    // gl.enableVertexAttribArray(positionAttributeLocation);
    // gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    // gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    // // Finally, draw the rectangle (2 triangles make a rectangle)
    // gl.drawArrays(gl.TRIANGLE_STRIP, 0, 3);
  }, []);
  return (
    <div className="w-full h-screen flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width="800"
        height="600"
        className="w-[50%] h-[50%]"
      />
    </div>
  );
};

export default Practice01;

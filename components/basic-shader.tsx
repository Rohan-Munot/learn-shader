import { useEffect, useRef } from "react";

// This is our new component
function BasicShader() {
  // We use a ref to get direct access to the <canvas> element
  const canvasRef = useRef(null);

  // This effect runs once, when the component is first mounted
  useEffect(() => {
    const canvas = canvasRef.current;
    // Get the WebGL rendering context
    const gl = canvas?.getContext("webgl");

    if (!gl) {
      console.error("WebGL not supported");
      return;
    }

    // 1. SHADER CODE
    // Our Vertex Shader
    const vertexShaderSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    // Our Fragment Shader
    const fragmentShaderSource = `
      precision mediump float;
      void main() {
        gl_FragColor = vec4(1.0, 0.0, 0.5, 1.0); // Magenta
      }
    `;

    // 2. BOILERPLATE: COMPILE SHADERS AND LINK PROGRAM
    // A helper function to create and compile a shader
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

    // A helper function to link the shaders into a program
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

    // 3. DATA: PROVIDE VERTICES FOR OUR RECTANGLE
    // Look up where the vertex data needs to go.
    const positionAttributeLocation = gl.getAttribLocation(
      program,
      "a_position"
    );

    // Create a buffer to put positions in
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

    // The four corners of our rectangle in Clip Space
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

    // 4. DRAW THE SCENE
    // Tell WebGL how to pull the data out of the buffer
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    // Finally, draw the rectangle (2 triangles make a rectangle)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }, []); // The empty array ensures this effect only runs once

  return <canvas ref={canvasRef} width="800" height="600" />;
}

export default BasicShader;

// MANGO PANIC — keyboard + mouse, with edge-triggered presses (Enter, R,
// P, M) so the game loop can react exactly once per key press.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set(); // keys pressed since the last consume()
    this.mouseX = null; // canvas x of the pointer, or null when untouched
    this.clicked = false; // a click since the last consume()

    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'Space'].includes(event.key)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.key.toLowerCase());
      this.keys.add(event.key.toLowerCase());
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('mousemove', (event) => {
      this.mouseX = this.toCanvasX(event, canvas);
    });
    canvas.addEventListener('mousedown', (event) => {
      this.mouseX = this.toCanvasX(event, canvas);
      this.clicked = true;
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  toCanvasX(event, canvas) {
    const rect = canvas.getBoundingClientRect();
    return ((event.clientX - rect.left) / rect.width) * canvas.width;
  }

  get left() {
    return this.keys.has('arrowleft') || this.keys.has('a');
  }

  get right() {
    return this.keys.has('arrowright') || this.keys.has('d');
  }

  // True once per physical press; the game loop calls this every frame.
  wasPressed(key) {
    return this.pressed.has(key.toLowerCase());
  }

  wasClicked() {
    return this.clicked;
  }

  consume() {
    this.pressed.clear();
    this.clicked = false;
  }
}

export class Spring {
  value: number
  velocity = 0
  target: number
  stiffness: number
  damping: number

  constructor(value: number, stiffness = 86, damping = 13) {
    this.value = value
    this.target = value
    this.stiffness = stiffness
    this.damping = damping
  }

  step(dt: number) {
    const force = (this.target - this.value) * this.stiffness - this.velocity * this.damping
    this.velocity += force * dt
    this.value += this.velocity * dt
  }

  impulse(velocity: number) {
    this.velocity += velocity
  }

  snap(value: number) {
    this.value = value
    this.target = value
    this.velocity = 0
  }
}

export class Spring2 {
  readonly x: Spring
  readonly y: Spring

  constructor(x: number, y: number, stiffness = 78, damping = 12) {
    this.x = new Spring(x, stiffness, damping)
    this.y = new Spring(y, stiffness, damping)
  }

  setTarget(x: number, y: number) {
    this.x.target = x
    this.y.target = y
  }

  step(dt: number) {
    this.x.step(dt)
    this.y.step(dt)
  }

  snap(x: number, y: number) {
    this.x.snap(x)
    this.y.snap(y)
  }
}

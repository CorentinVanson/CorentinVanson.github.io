import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { cutoutSrc, mascotAnchors, openEyePoses } from '../../data/anchors'
import { allPoses, mascotPoses, type MascotPose } from '../../data/mascots'
import { armRoot, poseArmTargets } from '../../rig/choreography'
import { decodePoseImage, isPoseImageReady } from '../../rig/poseImages'
import { Spring, Spring2 } from '../../rig/spring'
import type { RigProps } from '../../rig/types'

const LOOK_YAW: Record<string, number> = {
  left: -11,
  right: 11,
  up: 0,
  down: 2,
  center: 0,
}

const LOOK_PITCH: Record<string, number> = {
  left: 1,
  right: 1,
  up: -7,
  down: 7,
  center: 0,
}

type BlinkEye = { fill: string; rx: number; ry: number; stroke: number }

const blinkEyes: Partial<Record<MascotPose, { left: BlinkEye; right: BlinkEye }>> = {
  panicked: {
    left: { fill: '#f4f3f1', rx: 33, ry: 33, stroke: 4.4 },
    right: { fill: '#e7e4e2', rx: 33, ry: 33, stroke: 4.4 },
  },
  shrug: {
    left: { fill: '#f3e3d3', rx: 14, ry: 14, stroke: 3.4 },
    right: { fill: '#e6d0be', rx: 14, ry: 14, stroke: 3.4 },
  },
  excited: {
    left: { fill: '#f3e3d3', rx: 27, ry: 28, stroke: 4.4 },
    right: { fill: '#e5cfbd', rx: 27, ry: 28, stroke: 4.4 },
  },
}

function lidArc(cx: number, cy: number, rx: number) {
  const span = rx * 0.78
  return `M ${cx - span} ${cy - 1} Q ${cx} ${cy + rx * 0.42} ${cx + span} ${cy - 1}`
}

export function LivingMascot({ pose, lookAt = 'center', reacting = false, title, cardLabel }: RigProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const leanRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const leftArmRef = useRef<SVGPathElement>(null)
  const rightArmRef = useRef<SVGPathElement>(null)
  const leftHandRef = useRef<SVGCircleElement>(null)
  const rightHandRef = useRef<SVGCircleElement>(null)
  const leftLidRef = useRef<SVGGElement>(null)
  const rightLidRef = useRef<SVGGElement>(null)
  const mugRef = useRef<SVGGElement>(null)
  const cardRef = useRef<SVGGElement>(null)
  const steamRef = useRef<SVGGElement>(null)
  const lidKey = useId().replace(/:/g, '')
  const leftLidFill = `lid-left-${lidKey}`
  const rightLidFill = `lid-right-${lidKey}`
  const poseRef = useRef(pose)
  const shownPoseRef = useRef(pose)
  const requestRef = useRef(0)
  const lookRef = useRef(lookAt)
  const reactRef = useRef(reacting)
  const redrawRef = useRef<(() => void) | null>(null)
  const [shownPose, setShownPose] = useState(pose)

  useLayoutEffect(() => {
    if (pose === shownPoseRef.current) {
      void decodePoseImage(cutoutSrc[pose]).catch(() => undefined)
      return
    }
    const request = ++requestRef.current
    let active = true
    const commit = () => {
      if (!active || request !== requestRef.current) return
      setShownPose(pose)
    }
    const ready = () => {
      const node = rootRef.current?.querySelector(`img[data-pose="${pose}"]`)
      if (node instanceof HTMLImageElement && node.complete && node.naturalWidth > 0) {
        commit()
        return
      }
      if (node instanceof HTMLImageElement && typeof node.decode === 'function') {
        void node.decode().then(commit).catch(() => undefined)
        return
      }
      commit()
    }
    if (isPoseImageReady(cutoutSrc[pose])) {
      ready()
      return
    }
    decodePoseImage(cutoutSrc[pose]).then(ready).catch(() => undefined)
    return () => {
      active = false
    }
  }, [pose])

  useLayoutEffect(() => {
    shownPoseRef.current = shownPose
    poseRef.current = shownPose
    lookRef.current = lookAt
    reactRef.current = reacting
    redrawRef.current?.()
  }, [lookAt, reacting, shownPose])

  useEffect(() => {
    const root = rootRef.current
    const frame = frameRef.current
    const lean = leanRef.current
    if (!root || !frame || !lean) return

    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    const yaw = new Spring(0, 42, 11)
    const pitch = new Spring(0, 42, 11)
    const hop = new Spring(0, 120, 14)
    const squashX = new Spring(1, 140, 12)
    const squashY = new Spring(1, 140, 12)
    const lid = new Spring(0, 180, 18)
    const pointer = { x: 0, y: 0, active: false }

    const startTargets = poseArmTargets(poseRef.current, 0, false)
    const leftElbow = new Spring2(startTargets.leftElbow.x, startTargets.leftElbow.y, 70, 11)
    const leftHand = new Spring2(startTargets.leftHand.x, startTargets.leftHand.y, 58, 10)
    const rightElbow = new Spring2(startTargets.rightElbow.x, startTargets.rightElbow.y, 70, 11)
    const rightHand = new Spring2(startTargets.rightHand.x, startTargets.rightHand.y, 58, 10)

    let visible = true
    let frameId = 0
    let last = performance.now()
    let time = 0
    let nextBlinkAt = performance.now() + 3600 + Math.random() * 1600
    let blinkUntil = 0
    let squashUntil = 0
    let settleUntil = 0
    let lastPose = poseRef.current
    let lastReacting = false

    const resize = () => {
      const side = Math.max(1, Math.min(root.clientWidth, root.clientHeight))
      frame.style.width = `${side}px`
      frame.style.height = `${side}px`
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(root)
    resize()

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true
      },
      { threshold: 0.04 },
    )
    observer.observe(root)

    const onPointer = (event: PointerEvent) => {
      const rect = frame.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      pointer.y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
      pointer.active = true
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    const drawArm = (
      path: SVGPathElement | null,
      hand: SVGCircleElement | null,
      shoulder: { x: number; y: number },
      elbow: Spring2,
      tip: Spring2,
    ) => {
      if (path) {
        path.setAttribute('d', `M ${shoulder.x} ${shoulder.y} Q ${elbow.x.value} ${elbow.y.value} ${tip.x.value} ${tip.y.value}`)
      }
      if (hand) {
        hand.setAttribute('cx', String(tip.x.value))
        hand.setAttribute('cy', String(tip.y.value))
      }
    }

    const tick = (now: number) => {
      frameId = window.requestAnimationFrame(tick)
      const elapsed = Math.min(0.1, Math.max(0, (now - last) / 1000))
      last = now
      if (!visible) return
      const steps = Math.max(1, Math.ceil(elapsed / (1 / 60)))
      const dt = elapsed / steps

      const reduced = reducedMedia.matches
      const currentPose = poseRef.current
      const isReacting = reactRef.current
      if (currentPose !== lastPose) {
        squashY.snap(0.9)
        squashX.snap(1.08)
        squashY.target = 0.9
        squashX.target = 1.08
        squashUntil = time + 0.09
        settleUntil = time + 0.2
        hop.impulse(-46)
        lastPose = currentPose
      }
      if (isReacting && !lastReacting) {
        hop.impulse(-70)
        squashY.impulse(-1.4)
        leftHand.y.impulse(-80)
        rightHand.y.impulse(-80)
      }
      lastReacting = isReacting

      if (!reduced) time += elapsed

      if (squashUntil && time > squashUntil) {
        squashY.target = 1.06
        squashX.target = 0.97
        squashUntil = 0
      }
      if (settleUntil && time > settleUntil) {
        squashY.target = 1
        squashX.target = 1
        settleUntil = 0
      }

      const joyful = currentPose === 'celebrate' || currentPose === 'excited'
      if (!reduced && joyful) {
        hop.target = Math.sin(time * 6.2) * 7
      } else if (!reduced) {
        hop.target = Math.sin(time * 1.45) * 2.2
      } else {
        hop.target = 0
        squashX.target = 1
        squashY.target = 1
      }

      if (lookRef.current === 'cursor' && pointer.active) {
        yaw.target = Math.max(-12, Math.min(12, pointer.x * 11))
        pitch.target = Math.max(-8, Math.min(8, pointer.y * 6))
      } else if (lookRef.current !== 'cursor') {
        yaw.target = LOOK_YAW[lookRef.current] ?? 0
        pitch.target = LOOK_PITCH[lookRef.current] ?? 0
      } else {
        yaw.target = 0
        pitch.target = 0
      }

      if (reduced) {
        yaw.snap(yaw.target)
        pitch.snap(pitch.target)
        hop.snap(0)
        squashX.snap(1)
        squashY.snap(1)
      } else {
        for (let step = 0; step < steps; step += 1) {
          yaw.step(dt)
          pitch.step(dt)
          hop.step(dt)
          squashX.step(dt)
          squashY.step(dt)
        }
      }

      const targets = poseArmTargets(currentPose, reduced ? 0 : time, isReacting && !reduced)
      const lagX = yaw.value * 0.42
      const lagY = pitch.value * 0.28 + hop.value * 0.42
      const poke = isReacting && !reduced ? Math.sin(time * 18) * 16 : 0
      leftElbow.setTarget(targets.leftElbow.x + lagX * 0.25, targets.leftElbow.y + lagY * 0.28)
      leftHand.setTarget(targets.leftHand.x + lagX + poke, targets.leftHand.y + lagY)
      rightElbow.setTarget(targets.rightElbow.x + lagX * 0.25, targets.rightElbow.y + lagY * 0.28)
      rightHand.setTarget(targets.rightHand.x + lagX - poke, targets.rightHand.y + lagY)

      if (reduced) {
        leftElbow.snap(targets.leftElbow.x, targets.leftElbow.y)
        leftHand.snap(targets.leftHand.x, targets.leftHand.y)
        rightElbow.snap(targets.rightElbow.x, targets.rightElbow.y)
        rightHand.snap(targets.rightHand.x, targets.rightHand.y)
      } else {
        for (let step = 0; step < steps; step += 1) {
          leftElbow.step(dt)
          leftHand.step(dt)
          rightElbow.step(dt)
          rightHand.step(dt)
        }
      }

      lean.style.transform = `perspective(700px) rotateY(${yaw.value}deg) rotateX(${pitch.value}deg) translateY(${hop.value}px) scale(${squashX.value}, ${squashY.value})`

      if (shadowRef.current) {
        const lift = Math.max(0, -hop.value)
        const scale = 1 - lift * 0.012
        shadowRef.current.style.transform = `translateX(-50%) scale(${scale}, ${0.92 + scale * 0.08})`
        shadowRef.current.style.opacity = String(0.92 - lift * 0.018)
      }

      const leftShoulder = armRoot(currentPose, 'left')
      const rightShoulder = armRoot(currentPose, 'right')
      drawArm(leftArmRef.current, leftHandRef.current, leftShoulder, leftElbow, leftHand)
      drawArm(rightArmRef.current, rightHandRef.current, rightShoulder, rightElbow, rightHand)

      if (mugRef.current) {
        const showMug = currentPose === 'deadpan'
        mugRef.current.style.opacity = showMug ? '1' : '0'
        mugRef.current.setAttribute('transform', `translate(${rightHand.x.value + 8} ${rightHand.y.value - 34})`)
      }
      if (steamRef.current) {
        const rise = reduced ? 0 : (time * 18) % 16
        steamRef.current.setAttribute('transform', `translate(0 ${-rise})`)
        steamRef.current.style.opacity = currentPose === 'deadpan' ? String(0.75 - rise / 28) : '0'
      }
      if (cardRef.current) {
        cardRef.current.style.opacity = currentPose === 'reviewer' ? '1' : '0'
        cardRef.current.setAttribute(
          'transform',
          `translate(${rightHand.x.value} ${rightHand.y.value}) rotate(-8)`,
        )
      }

      const canBlink = openEyePoses.includes(currentPose)
      const wall = performance.now()
      if (!reduced && canBlink && wall >= nextBlinkAt && wall >= blinkUntil) {
        blinkUntil = wall + 140
        nextBlinkAt = wall + 3500 + Math.random() * 2000
      }
      lid.target = !reduced && canBlink && wall < blinkUntil ? 1 : 0
      if (wall >= blinkUntil) blinkUntil = 0
      if (reduced) lid.snap(0)
      else {
        for (let step = 0; step < steps; step += 1) lid.step(dt)
      }

      const anchor = mascotAnchors[currentPose]
      const blink = blinkEyes[currentPose]
      const lidOpacity = String(Math.max(0, Math.min(1, lid.value)))
      for (const [node, eye, spec] of [
        [leftLidRef.current, anchor.leftEye, blink?.left],
        [rightLidRef.current, anchor.rightEye, blink?.right],
      ] as const) {
        if (!node || !spec) {
          if (node) node.style.opacity = '0'
          continue
        }
        const cx = eye[0] * 600
        const cy = eye[1] * 600
        const cover = node.querySelector('ellipse')
        const arc = node.querySelector('path')
        if (cover) {
          cover.setAttribute('cx', String(cx))
          cover.setAttribute('cy', String(cy))
          cover.setAttribute('rx', String(spec.rx))
          cover.setAttribute('ry', String(spec.ry))
        }
        const stops = node.parentElement?.querySelectorAll(`[data-lid="${node === leftLidRef.current ? 'left' : 'right'}"] stop`)
        stops?.forEach((stop) => stop.setAttribute('stop-color', spec.fill))
        if (arc) {
          arc.setAttribute('d', lidArc(cx, cy, spec.rx))
          arc.setAttribute('stroke-width', String(spec.stroke))
        }
        node.style.opacity = lidOpacity
      }
    }

    redrawRef.current = () => {
      const currentPose = poseRef.current
      const leftShoulder = armRoot(currentPose, 'left')
      const rightShoulder = armRoot(currentPose, 'right')
      drawArm(leftArmRef.current, leftHandRef.current, leftShoulder, leftElbow, leftHand)
      drawArm(rightArmRef.current, rightHandRef.current, rightShoulder, rightElbow, rightHand)
      if (mugRef.current) {
        mugRef.current.style.opacity = currentPose === 'deadpan' ? '1' : '0'
      }
      if (steamRef.current) {
        steamRef.current.style.opacity = currentPose === 'deadpan' ? '0.75' : '0'
      }
      if (cardRef.current) {
        cardRef.current.style.opacity = currentPose === 'reviewer' ? '1' : '0'
        cardRef.current.setAttribute(
          'transform',
          `translate(${rightHand.x.value} ${rightHand.y.value}) rotate(-8)`,
        )
      }
      if (mugRef.current) {
        mugRef.current.setAttribute('transform', `translate(${rightHand.x.value + 8} ${rightHand.y.value - 34})`)
      }
    }

    frameId = window.requestAnimationFrame(tick)
    return () => {
      redrawRef.current = null
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('pointermove', onPointer)
      observer.disconnect()
      resizeObserver.disconnect()
    }
  }, [])

  const anchor = mascotAnchors[shownPose]
  const blink = blinkEyes[shownPose]

  return (
    <div ref={rootRef} className="living-mascot">
      <div ref={frameRef} className="living-frame">
        <div
          ref={shadowRef}
          className="living-shadow"
          style={{ top: `${anchor.feetY * 100}%` }}
        />
        <div ref={leanRef} className="living-lean">
          {allPoses.map((poseName) => {
            const visible = poseName === shownPose
            return (
              <img
                key={poseName}
                data-pose={poseName}
                className="living-figure"
                src={cutoutSrc[poseName]}
                alt={visible ? (title ?? mascotPoses[poseName].alt) : ''}
                aria-hidden={!visible}
                draggable={false}
                decoding="async"
                style={{ opacity: visible ? 1 : 0, visibility: visible ? 'visible' : 'hidden' }}
              />
            )
          })}
          <svg className="living-arms" viewBox="0 0 600 600" aria-hidden="true">
            <defs>
              <radialGradient id={leftLidFill} data-lid="left">
                <stop offset="94%" stopColor={blink?.left.fill ?? '#f3f2f0'} />
                <stop offset="100%" stopColor={blink?.left.fill ?? '#f3f2f0'} stopOpacity="0" />
              </radialGradient>
              <radialGradient id={rightLidFill} data-lid="right">
                <stop offset="94%" stopColor={blink?.right.fill ?? '#f3f2f0'} />
                <stop offset="100%" stopColor={blink?.right.fill ?? '#f3f2f0'} stopOpacity="0" />
              </radialGradient>
            </defs>
            <g ref={leftLidRef} opacity="0">
              <ellipse
                cx={anchor.leftEye[0] * 600}
                cy={anchor.leftEye[1] * 600}
                rx={blink?.left.rx ?? 12}
                ry={blink?.left.ry ?? 12}
                fill={`url(#${leftLidFill})`}
              />
              <path
                className="living-lid"
                d={lidArc(anchor.leftEye[0] * 600, anchor.leftEye[1] * 600, blink?.left.rx ?? 12)}
                strokeWidth={blink?.left.stroke ?? 4}
              />
            </g>
            <g ref={rightLidRef} opacity="0">
              <ellipse
                cx={anchor.rightEye[0] * 600}
                cy={anchor.rightEye[1] * 600}
                rx={blink?.right.rx ?? 12}
                ry={blink?.right.ry ?? 12}
                fill={`url(#${rightLidFill})`}
              />
              <path
                className="living-lid"
                d={lidArc(anchor.rightEye[0] * 600, anchor.rightEye[1] * 600, blink?.right.rx ?? 12)}
                strokeWidth={blink?.right.stroke ?? 4}
              />
            </g>
            <path ref={leftArmRef} className="living-stroke" />
            <path ref={rightArmRef} className="living-stroke" />
            <g ref={cardRef} className="living-prop" style={{ opacity: shownPose === 'reviewer' ? 1 : 0 }}>
              <rect x="-84" y="-102" width="168" height="102" fill="#F2B705" stroke="#111111" strokeWidth="5" />
              {cardLabel ? (
                <text className="living-card-label" x="0" y="-51" textAnchor="middle" dominantBaseline="central">
                  {cardLabel}
                </text>
              ) : null}
            </g>
            <circle ref={leftHandRef} className="living-mitten" r="13" />
            <circle ref={rightHandRef} className="living-mitten" r="13" />
            <g ref={mugRef} className="living-prop" style={{ opacity: shownPose === 'deadpan' ? 1 : 0 }}>
              <rect x="-16" y="-8" width="30" height="28" rx="5" fill="#f7f4ee" stroke="#111111" strokeWidth="3" />
              <rect x="-16" y="0" width="30" height="6" fill="#f2b705" />
              <path d="M14 0 C26 0 26 16 14 16" fill="none" stroke="#111111" strokeWidth="3" />
              <g ref={steamRef}>
                <path d="M-6 -12 C-10 -20 -2 -24 -6 -32" fill="none" stroke="#6f675c" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M6 -12 C2 -20 10 -24 6 -32" fill="none" stroke="#6f675c" strokeWidth="3.2" strokeLinecap="round" />
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}

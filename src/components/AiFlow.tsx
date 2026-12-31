import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { aiFlowSteps } from '../data/content'
import { Mascot } from './Mascot'

type Box = {
  x: number
  y: number
  w: number
  h: number
  r: number
  b: number
  cx: number
  cy: number
}

type Dir = 'left' | 'right' | 'up' | 'down'

type Head = { x: number; y: number; dir: Dir }

type Arrow = {
  id: string
  d: string
  kind: 'forward' | 'loop'
  head: Head
  label?: string
  lx: number
  ly: number
  anchor: 'middle' | 'start' | 'end'
  wrap?: boolean
}

type Frame = { x: number; y: number; w: number; h: number }

const HEAD = 13
const LOOP_COPY =
  'Ask questions, then Answer. Still unclear returns to Ask questions. Clear continues to Split the work into tasks. Build one task, then Review the task. Needs changes returns to Build one task. Approved, next task returns to Build one task. All tasks done continues to Approve the result. Write the tests, then Update the docs, then Give final approval, then Improve the AI\'s skills and instructions, done by Me and AI together. Next iteration returns to Describe the need.'

function boxOf(el: Element, root: DOMRect): Box {
  const rect = el.getBoundingClientRect()
  const x = rect.left - root.left
  const y = rect.top - root.top
  return {
    x,
    y,
    w: rect.width,
    h: rect.height,
    r: x + rect.width,
    b: y + rect.height,
    cx: x + rect.width / 2,
    cy: y + rect.height / 2,
  }
}

function headPoints(head: Head) {
  const { x, y, dir } = head
  const long = HEAD
  const wide = 8
  if (dir === 'right') return `${x},${y} ${x - long},${y - wide} ${x - long},${y + wide}`
  if (dir === 'left') return `${x},${y} ${x + long},${y - wide} ${x + long},${y + wide}`
  if (dir === 'down') return `${x},${y} ${x - wide},${y - long} ${x + wide},${y - long}`
  return `${x},${y} ${x - wide},${y + long} ${x + wide},${y + long}`
}

function route(
  boxes: Record<string, Box>,
  vertical: boolean,
  boardW: number,
): { arrows: Arrow[]; frames: Frame[] } {
  const need = boxes.need
  const ask = boxes.ask
  const answer = boxes.answer
  const split = boxes.split
  const build = boxes.build
  const review = boxes.review
  const approve = boxes.approve
  const tests = boxes.tests
  const docs = boxes.docs
  const finalStep = boxes.final
  const improve = boxes.improve

  if (vertical) {
    const leftRail = Math.max(14, ask.x - 18)
    const rightRail = Math.min(boardW - 14, build.r + 18)
    const questionLane = answer.b + 58
    const gapY = (build.b + review.y) / 2

    const arrows: Arrow[] = [
      down('need-ask', need, ask),
      down('ask-answer', ask, answer),
      {
        id: 'still-unclear',
        kind: 'loop',
        d: `M ${answer.cx} ${answer.b} V ${questionLane} H ${leftRail} V ${ask.cy} H ${ask.x - HEAD}`,
        head: { x: ask.x - 2, y: ask.cy, dir: 'right' },
        label: 'Still unclear',
        lx: (answer.cx + leftRail) / 2,
        ly: questionLane - 30,
        anchor: 'middle',
      },
      {
        ...down('answer-split', answer, split),
        label: 'Clear',
        lx: answer.cx + 18,
        ly: questionLane + 36,
        anchor: 'start',
      },
      down('split-build', split, build),
      down('build-review', build, review),
      {
        id: 'needs-changes',
        kind: 'loop',
        d: `M ${review.x} ${review.cy} H ${leftRail} V ${build.cy} H ${build.x - HEAD}`,
        head: { x: build.x - 2, y: build.cy, dir: 'right' },
        label: 'Needs changes',
        lx: leftRail + 8,
        ly: gapY,
        anchor: 'start',
        wrap: true,
      },
      {
        id: 'next-task',
        kind: 'loop',
        d: `M ${review.r} ${review.cy} H ${rightRail} V ${build.cy} H ${build.r + HEAD}`,
        head: { x: build.r + 2, y: build.cy, dir: 'left' },
        label: 'Approved, next task',
        lx: rightRail - 8,
        ly: gapY,
        anchor: 'end',
        wrap: true,
      },
      {
        ...down('review-approve', review, approve),
        label: 'All tasks done',
        lx: Math.min(review.cx + 18, boardW - 156),
        ly: (review.b + approve.y) / 2,
        anchor: 'start',
      },
      down('approve-tests', approve, tests),
      down('tests-docs', tests, docs),
      down('docs-final', docs, finalStep),
      down('final-improve', finalStep, improve),
      down('improve-next', improve, boxes.next),
    ]

    return {
      arrows,
      frames: [
        {
          x: leftRail - 12,
          y: ask.y - 12,
          w: ask.r - leftRail + 24,
          h: questionLane - ask.y + 26,
        },
        {
          x: leftRail - 12,
          y: build.y - 12,
          w: rightRail - leftRail + 24,
          h: review.b - build.y + 24,
        },
      ],
    }
  }

  const questionLane = Math.max(ask.b, answer.b) + 64
  const splitLane = questionLane + 36
  const innerDrop = review.x + 52
  const outerDrop = review.r - 28
  const innerRise = build.r - 50
  const outerRise = build.x + 30
  const laneA = Math.max(build.b, review.b) + 58
  const laneB = laneA + 60
  const finishLane = laneB + 36
  const reviewArrowY = review.y + 22
  const clearFrameRight = answer.r + 10
  const clearHeadLeft = split.x - HEAD

  const arrows: Arrow[] = [
    across('need-ask', need, ask),
    across('ask-answer', ask, answer),
    {
      id: 'still-unclear',
      kind: 'loop',
      d: `M ${answer.cx} ${answer.b} V ${questionLane} H ${ask.cx} V ${ask.b + HEAD}`,
      head: { x: ask.cx, y: ask.b + 2, dir: 'up' },
      label: 'Still unclear',
      lx: (answer.cx + ask.cx) / 2,
      ly: questionLane - 30,
      anchor: 'middle',
    },
    {
      ...across('answer-split', answer, split),
      label: 'Clear',
      lx: (clearFrameRight + 16 + clearHeadLeft - 16) / 2,
      ly: answer.cy - 30,
      anchor: 'middle',
    },
    {
      id: 'split-build',
      kind: 'forward',
      d: `M ${split.cx} ${split.b} V ${splitLane} H ${build.cx} V ${build.y - HEAD}`,
      head: { x: build.cx, y: build.y - 2, dir: 'down' },
      lx: 0,
      ly: 0,
      anchor: 'middle',
    },
    across('build-review', build, review),
    {
      id: 'needs-changes',
      kind: 'loop',
      d: `M ${innerDrop} ${review.b} V ${laneA} H ${innerRise} V ${build.b + HEAD}`,
      head: { x: innerRise, y: build.b + 2, dir: 'up' },
      label: 'Needs changes',
      lx: (innerDrop + innerRise) / 2,
      ly: laneA - 30,
      anchor: 'middle',
    },
    {
      id: 'next-task',
      kind: 'loop',
      d: `M ${outerDrop} ${review.b} V ${laneB} H ${outerRise} V ${build.b + HEAD}`,
      head: { x: outerRise, y: build.b + 2, dir: 'up' },
      label: 'Approved, next task',
      lx: (outerDrop + outerRise) / 2,
      ly: laneB - 30,
      anchor: 'middle',
    },
    {
      id: 'review-approve',
      kind: 'forward',
      d: `M ${review.r} ${reviewArrowY} H ${approve.x - HEAD}`,
      head: { x: approve.x - 2, y: reviewArrowY, dir: 'right' },
      label: 'All tasks done',
      lx: (review.r + approve.x) / 2,
      ly: reviewArrowY - 24,
      anchor: 'middle',
    },
    {
      id: 'approve-tests',
      kind: 'forward',
      d: `M ${approve.cx} ${approve.b} V ${finishLane} H ${tests.cx} V ${tests.y - HEAD}`,
      head: { x: tests.cx, y: tests.y - 2, dir: 'down' },
      lx: 0,
      ly: 0,
      anchor: 'middle',
    },
    across('tests-docs', tests, docs),
    across('docs-final', docs, finalStep),
    across('final-improve', finalStep, improve),
    {
      id: 'next-iteration',
      kind: 'loop',
      d: `M ${improve.cx} ${improve.b} V ${improve.b + 48} H 7 V ${need.cy} H ${need.x - HEAD}`,
      head: { x: need.x - 2, y: need.cy, dir: 'right' },
      label: 'Next iteration',
      lx: (7 + improve.cx) / 2,
      ly: improve.b + 26,
      anchor: 'middle',
    },
  ]

  return {
    arrows,
    frames: [
      {
        x: ask.x - 12,
        y: ask.y - 12,
        w: answer.r - ask.x + 22,
        h: questionLane - ask.y + 26,
      },
      {
        x: build.x - 12,
        y: build.y - 12,
        w: review.r - build.x + 24,
        h: laneB - build.y + 26,
      },
    ],
  }
}

function across(id: string, from: Box, to: Box): Arrow {
  const y = (from.cy + to.cy) / 2
  return {
    id,
    kind: 'forward',
    d: `M ${from.r} ${y} H ${to.x - HEAD}`,
    head: { x: to.x - 2, y, dir: 'right' },
    lx: 0,
    ly: 0,
    anchor: 'middle',
  }
}

function down(id: string, from: Box, to: Box): Arrow {
  return {
    id,
    kind: 'forward',
    d: `M ${from.cx} ${from.b} V ${to.y - HEAD}`,
    head: { x: from.cx, y: to.y - 2, dir: 'down' },
    lx: 0,
    ly: 0,
    anchor: 'middle',
  }
}

export function AiFlow() {
  const boardRef = useRef<HTMLDivElement | null>(null)
  const [arrows, setArrows] = useState<Arrow[]>([])
  const [frames, setFrames] = useState<Frame[]>([])
  const [size, setSize] = useState({ w: 0, h: 0 })
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [drawn, setDrawn] = useState(reducedMotion)
  const [animate, setAnimate] = useState(false)
  const [showCat, setShowCat] = useState(false)
  const [catBox, setCatBox] = useState({ x: 0, y: 0, w: 0 })

  useLayoutEffect(() => {
    const board = boardRef.current
    if (!board) return

    const measure = () => {
      const root = board.getBoundingClientRect()
      const boxes: Record<string, Box> = {}
      for (const step of aiFlowSteps) {
        const node = board.querySelector(`[data-step="${step.id}"]`)
        if (!node) return
        boxes[step.id] = boxOf(node, root)
      }
      const vertical = boxes.ask.y > boxes.need.b - 4
      const nextControl = board.querySelector('.ai-flow-next')
      if (vertical) {
        if (!nextControl) return
        boxes.next = boxOf(nextControl, root)
      }
      const next = route(boxes, vertical, root.width)
      setArrows(next.arrows)
      setFrames(next.frames)
      setSize({ w: root.width, h: root.height })

      const review = boxes.review
      const approve = boxes.approve
      const catW = 108
      const gap = approve.x - review.r
      const fits = !vertical && gap >= catW + 24
      setShowCat(fits)
      if (fits) {
        setCatBox({
          x: review.r + 14,
          y: review.y + 52,
          w: catW,
        })
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(board)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    const board = boardRef.current
    if (!board) return
    if (reducedMotion) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setAnimate(true)
        window.requestAnimationFrame(() => setDrawn(true))
        observer.disconnect()
      },
      { threshold: 0.28 },
    )
    observer.observe(board)
    return () => observer.disconnect()
  }, [reducedMotion])

  const headsVisible = !animate || drawn

  return (
    <div className={`ai-flow${animate ? ' is-animating' : ''}${drawn ? ' is-drawn' : ''}`}>
      <div className="ai-flow-legend">
        <span className="is-me">Me</span>
        <span className="is-ai">AI</span>
      </div>
      <div className="ai-flow-board" ref={boardRef}>
        <svg
          className="ai-flow-arrows"
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${Math.max(size.w, 1)} ${Math.max(size.h, 1)}`}
          aria-hidden="true"
        >
          {frames.map((frame) => (
            <rect
              key={`${frame.x}-${frame.y}`}
              className="ai-flow-frame"
              x={frame.x}
              y={frame.y}
              width={frame.w}
              height={frame.h}
            />
          ))}
          {arrows.map((arrow, index) => (
            <g key={arrow.id}>
              {arrow.kind === 'loop' ? (
                <path
                  className="is-loop-edge"
                  d={arrow.d}
                  pathLength={1}
                  style={{ ['--delay' as string]: `${index * 70}ms` }}
                />
              ) : null}
              <path
                className={arrow.kind === 'loop' ? 'is-loop' : 'is-forward'}
                d={arrow.d}
                pathLength={1}
                style={{ ['--delay' as string]: `${index * 70}ms` }}
              />
              {headsVisible ? (
                <polygon
                  className={`ai-flow-head${arrow.kind === 'loop' ? ' is-loop' : ''}`}
                  points={headPoints(arrow.head)}
                />
              ) : null}
            </g>
          ))}
        </svg>
        <ol className="ai-flow-steps">
          {aiFlowSteps.map((step) => (
            <li
              key={step.id}
              data-step={step.id}
              className={step.owner === 'Me' ? 'is-me' : step.owner === 'AI' ? 'is-ai' : 'is-both'}
            >
              <span className="ai-flow-owner">{step.owner}</span>
              <span className="ai-flow-text">{step.text}</span>
            </li>
          ))}
        </ol>
        {arrows
          .filter((arrow) => arrow.label)
          .map((arrow) => (
            <span
              key={`${arrow.id}-label`}
              className={`ai-flow-label is-${arrow.anchor}${arrow.wrap ? ' is-wrap' : ''}`}
              style={{ left: arrow.lx, top: arrow.ly }}
            >
              {arrow.label}
            </span>
          ))}
        {showCat ? (
          <div className="ai-flow-cat" style={{ left: catBox.x, top: catBox.y, width: catBox.w }}>
            <Mascot pose="skeptical" lookAt="left" />
          </div>
        ) : null}
        <button
          type="button"
          className="ai-flow-next"
          aria-label="Next iteration, back to Describe the need"
          onClick={() => {
            const target = boardRef.current?.querySelector('[data-step="need"]')
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            target?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
          }}
        >
          <span>Next iteration</span>
          <svg viewBox="0 0 22 22" aria-hidden="true">
            <path d="M11 18 V5" fill="none" stroke="#111111" strokeWidth="2.4" strokeLinecap="square" />
            <path d="M5.5 10.5 L11 4.5 L16.5 10.5" fill="none" stroke="#111111" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" />
          </svg>
        </button>
      </div>
      <p className="visually-hidden">{LOOP_COPY}</p>
    </div>
  )
}

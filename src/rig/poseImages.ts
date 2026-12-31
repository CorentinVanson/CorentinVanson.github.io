import { cutoutSrc } from '../data/anchors'

const pending = new Map<string, Promise<void>>()
const ready = new Set<string>()

export function isPoseImageReady(src: string) {
  return ready.has(src)
}

export function decodePoseImage(src: string): Promise<void> {
  const existing = pending.get(src)
  if (existing) return existing

  const task = new Promise<void>((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.src = src
    const finish = () => {
      ready.add(src)
      resolve()
    }
    if (typeof image.decode === 'function') {
      image.decode().then(finish).catch(() => {
        if (image.complete && image.naturalWidth > 0) finish()
        else reject(new Error(`Could not decode ${src}`))
      })
      return
    }
    image.onload = finish
    image.onerror = () => reject(new Error(`Could not decode ${src}`))
  })

  pending.set(src, task)
  task.catch(() => {
    pending.delete(src)
  })
  return task
}

export function preloadPoseImages() {
  const start = () => {
    for (const src of Object.values(cutoutSrc)) {
      void decodePoseImage(src).catch(() => undefined)
    }
  }

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => start(), { timeout: 1500 })
    return
  }
  window.setTimeout(start, 300)
}

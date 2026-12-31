import {estimate} from './style'

export async function analyze(file:File) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8*1024*1024)
    throw Error('Choose a JPEG, PNG or WebP up to 8 MB.')
  const image = await createImageBitmap(file).catch(() => { throw Error('Cannot open this image. Try another photo.') })
  try {
    const {FaceLandmarker, FilesetResolver} = await import('@mediapipe/tasks-vision')
    const wasm = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm')
    const detector = await FaceLandmarker.createFromOptions(wasm, {
      baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
      runningMode: 'IMAGE', numFaces: 2
    })
    try {
      const faces = detector.detect(image).faceLandmarks
      if (faces.length !== 1) throw Error('Use a front-facing photo with exactly one visible face.')
      const p = faces[0]
      const distance = (a:number,b:number) => Math.hypot(
        (p[a].x-p[b].x)*image.width, (p[a].y-p[b].y)*image.height)
      return estimate(distance(10,152), distance(234,454), distance(172,397), distance(127,356))
    } finally { detector.close() }
  } finally { image.close() }
}

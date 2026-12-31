export const styles = {
  Oval: ['Try a layered bob or tapered curls to frame your cheekbones.', 'Try a soft rectangle about as wide as your cheekbones.'],
  Round: ['Try a high puff or textured crop with lift at the crown to add height.', 'Angular frames add definition against softer contours.'],
  Square: ['Try loose waves or rounded layers to soften the jawline.', 'Thin oval frames echo the curves around your eyes.'],
  Heart: ['Try chin-length twists or a bob to add fullness near the jaw.', 'Light, bottom-heavy frames draw attention below the brow.'],
  Long: ['Try a fringe or a wide curly cut to add volume at the sides.', 'Deep frames break up the vertical line of the face.']
}

export type Shape = keyof typeof styles
export const palettes = {
  Everyday: ['Ivory', 'DarkOliveGreen', 'Sienna'],
  Formal: ['MidnightBlue', 'Gainsboro', 'Maroon'],
  Bold: ['Coral', 'Indigo', 'Gold']
}

// Approximate styling cues from a frontal image. Thresholds need user testing.
export function estimate(length:number, cheeks:number, jaw:number, temples:number): Shape {
  if (![length, cheeks, jaw, temples].every(n => Number.isFinite(n) && n > 0))
    throw Error('Try a clear, front-facing photo.')
  if (length / cheeks > 1.48) return 'Long'
  if (temples / jaw > 1.23) return 'Heart'
  if (jaw / cheeks > .88) return 'Square'
  return length / cheeks < 1.23 ? 'Round' : 'Oval'
}

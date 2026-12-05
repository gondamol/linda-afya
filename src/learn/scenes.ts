// Which illustration goes with each lesson step (see LessonScene.tsx).

export type SceneId =
  | 'heart'
  | 'silent'
  | 'shield'
  | 'five'
  | 'meter'
  | 'chart'
  | 'scale'
  | 'tape'
  | 'gauge'
  | 'plate'
  | 'walker'
  | 'talk'
  | 'salt'
  | 'smokefree'
  | 'breathe'
  | 'cup'
  | 'calendar'
  | 'foot'

/** Which scene illustrates each section of each topic (by section index). */
const TOPIC_SCENES: Record<string, SceneId[]> = {
  'ncd-basics': ['heart', 'silent', 'shield'],
  findrisc: ['five', 'meter', 'five'],
  'cvd-chart': ['chart', 'five', 'chart'],
  numbers: ['scale', 'tape', 'gauge'],
  prevent: ['plate', 'walker'],
  communicate: ['talk', 'talk', 'talk'],
  salt: ['salt', 'salt', 'plate'],
  smoking: ['smokefree', 'heart', 'talk'],
  stress: ['breathe', 'breathe', 'talk'],
  move: ['walker', 'heart', 'walker'],
  sugar: ['cup', 'cup', 'plate'],
  alcohol: ['cup', 'shield'],
  medicines: ['calendar', 'calendar', 'talk'],
  'bp-reading': ['gauge', 'gauge', 'gauge'],
  feet: ['foot', 'foot', 'foot'],
}

export function sceneFor(topicId: string, step: number): SceneId {
  const list = TOPIC_SCENES[topicId]
  return list?.[step] ?? list?.[0] ?? 'shield'
}


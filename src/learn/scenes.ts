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

/** Which scene illustrates each section of each topic (by section index). */
const TOPIC_SCENES: Record<string, SceneId[]> = {
  'ncd-basics': ['heart', 'silent', 'shield'],
  findrisc: ['five', 'meter', 'five'],
  'cvd-chart': ['chart', 'five', 'chart'],
  numbers: ['scale', 'tape', 'gauge'],
  prevent: ['plate', 'walker'],
  communicate: ['talk', 'talk'],
}

export function sceneFor(topicId: string, step: number): SceneId {
  const list = TOPIC_SCENES[topicId]
  return list?.[step] ?? list?.[0] ?? 'shield'
}


// Run axe-core against a rendered container. Colour contrast is checked
// separately (src/design/__tests__/tokens.test.ts), because jsdom cannot
// compute layout or colours; everything else axe can see in jsdom is checked.
import axe from 'axe-core'

export async function axeViolations(container: Element): Promise<string[]> {
  const result = await axe.run(container, {
    rules: {
      'color-contrast': { enabled: false },
      // Page-level rules that need the whole document, not a fragment.
      region: { enabled: false },
    },
    resultTypes: ['violations'],
  })
  return result.violations.map(
    (v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`,
  )
}

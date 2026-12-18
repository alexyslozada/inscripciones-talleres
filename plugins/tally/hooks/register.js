let calls = 0
export function register(on) {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'tally', description: 'Cuántas herramientas usó Claude en esta sesión' })
    return next(e)
  })
  on('tool.call', async ($, e, next) => { calls += 1; return next(e) })
  on('command.run', { command: 'tally' }, async ($, e) => ({ text: `Claude usó ${calls} herramientas en esta sesión.` }))
}

import { describeError } from '../lib/db-errors'

export function LoadError({ error, retry }) {
  return (
    <div role="alert" className="glass-panel p-6 rounded-lg space-y-4">
      <p>{describeError(error)}</p>
      <button className="glow-btn rounded-lg px-4" onClick={retry}>Try again</button>
    </div>
  )
}

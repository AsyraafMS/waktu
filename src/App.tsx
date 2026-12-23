import { APP_NAME, APP_VERSION } from './lib/meta'

export function App() {
  return (
    <main className="shell">
      <h1>{APP_NAME}</h1>
      <p>Scaffold is live. v{APP_VERSION}.</p>
    </main>
  )
}

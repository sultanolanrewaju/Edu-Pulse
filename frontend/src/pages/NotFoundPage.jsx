import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="intro">
      <span className="eyebrow">Page not found</span>
      <h1 className="title">That page doesn't exist</h1>
      <p className="lead">The link may be out of date. <Link to="/where">Go to the priority ranking</Link>.</p>
    </section>
  )
}

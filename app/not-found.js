import Link from "next/link"

export default function NotFound() {
  return (
    <div className="page empty">
      <h1>That page is not on the shelf.</h1>
      <Link href="/">Back home</Link>
    </div>
  )
}

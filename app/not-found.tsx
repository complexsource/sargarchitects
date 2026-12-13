import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap inner">
      <h1>404 / Off plan</h1>
      <p>This page couldn’t be found.</p>
      <Link href="/" className="pill dark">
        Back home ↗
      </Link>
    </div>
  );
}

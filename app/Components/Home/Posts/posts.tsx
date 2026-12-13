import GetPosts from "./GetPosts";
import Link from "next/link";
export default function Posts() {
  return (
    <section className="page-panel">
      <div className="home-intro">
        <span className="eyebrow">THE COMMUNITY SPACE</span>
        <h1>
          A good question can
          <br />
          start something great<span className="accent">.</span>
        </h1>
        <p>
          Find a fresh perspective. Share what you know.
          <br />
          There’s always something to discover together.
        </p>
        <Link href="/question/add" className="button primary">
          Ask the community ↗
        </Link>
        <span className="intro-art" aria-hidden="true">
          ?
        </span>
      </div>
      <div className="section-heading">
        <div>
          <span className="eyebrow">EXPLORE & LEARN</span>
          <h2>Community conversations</h2>
        </div>
        <Link className="text-link" href="/question">
          All questions →
        </Link>
      </div>
      <GetPosts />
    </section>
  );
}

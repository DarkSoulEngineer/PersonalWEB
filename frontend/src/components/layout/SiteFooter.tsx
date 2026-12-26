import Link from "next/link";
import { getCv } from "@/lib/cv";
import { getPostList } from "@/lib/posts";

export default function SiteFooter() {
  const { profile, contact } = getCv();
  const posts = getPostList().slice(0, 3);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__about">
          <p className="site-footer__tagline">{profile.headline}</p>
          <a href={`mailto:${contact.email}`} className="site-footer__mail">
            {contact.email}
          </a>
        </div>

        <nav className="site-footer__cols" aria-label="Footer">
          <div>
            <h2 className="mono-label">work</h2>
            <ul>
              <li><Link href="/projects">Projects</Link></li>
              <li><Link href="/services">Services</Link></li>
              <li><Link href="/cv">CV</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="mono-label">writing</h2>
            <ul>
              <li><Link href="/articles">All articles</Link></li>
              {posts.map((post) => (
                <li key={post.id}>
                  <Link href={`/posts/${post.id}`} className="clamp-2">{post.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mono-label">me</h2>
            <ul>
              <li><Link href="/">Home</Link></li>
              <li>
                <a href={profile.links.github} target="_blank" rel="noopener noreferrer me">GitHub</a>
              </li>
              <li>
                <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer me">LinkedIn</a>
              </li>
              <li><a href={`mailto:${contact.email}`}>Email</a></li>
            </ul>
          </div>
        </nav>
      </div>
      <div className="wrap">
        <div className="site-footer__legal">
          <span>
            &copy; {year} {profile.name}
          </span>
          <span>{profile.aliases[0]}</span>
        </div>
      </div>
    </footer>
  );
}

import { NAV_ITEMS, type NavItem } from "@/components/layout/nav";
import { getPostList } from "./posts";
import { projectDetailPath } from "./project-routes";
import { getProjects } from "./projects";

// Sub-pages exist only for projects with a case study and for published posts.
export function getNavTree(): NavItem[] {
  const projectPages = getProjects().flatMap((project) => {
    const href = projectDetailPath(project.id);
    return href ? [{ href, label: project.name }] : [];
  });
  const postPages = getPostList().map((post) => ({ href: `/posts/${post.id}`, label: post.title }));

  return NAV_ITEMS.map((item) => {
    if (item.href === "/projects" && projectPages.length > 0) return { ...item, children: projectPages };
    if (item.href === "/articles" && postPages.length > 0) return { ...item, children: postPages };
    return item;
  });
}

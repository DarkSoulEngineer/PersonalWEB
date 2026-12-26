import HomeView from "@/components/home/HomeView";
import JsonLd from "@/components/ui/JsonLd";
import { getCv } from "@/lib/cv";
import { getPostList } from "@/lib/posts";
import { getProjects } from "@/lib/projects";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";
import { profilePageSchema } from "@/lib/structured-data";

export default function HomePage() {
  return (
    <>
      <JsonLd data={profilePageSchema("/", SITE_TITLE, SITE_DESCRIPTION)} />
      <HomeView
        cv={getCv()}
        posts={getPostList().slice(0, 3)}
        projects={getProjects().filter((project) => project.featured).slice(0, 4)}
      />
    </>
  );
}

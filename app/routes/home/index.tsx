
import type { Route } from "./+types/index";
import FeaturedProjects from "~/components/FeaturedProjects";
import type { Project, StrapiPost, StrapiProject, StrapiResponse } from "~/types";
import AboutPreview from "~/components/AboutPreview";
import type { Post } from "~/types";
import LatestPosts from "~/components/LatestPosts";


export function meta({ }: Route.MetaArgs) {
  return [
    { title: "The Friendly Dev | Welcome" },
    { name: "description", content: "Custom Website developement" },
  ];
}

export async function loader({ request }: Route.LoaderArgs): Promise<{ projects: Project[]; posts: Post[] }> {

  const url = new URL(request.url);

  const [projectRes, postRes] = await Promise.all([
    fetch(`${import.meta.env.VITE_API_URL}/projects?filters[featured][$eq]=true&populate=*`),
    fetch(`${import.meta.env.VITE_API_URL}/posts?sort[0]=date:desc&populate=*`),


  ]);

  if (!projectRes.ok || !postRes.ok) {
    throw new Error('Failed to fetch projects or posts');
  }

  const projectJson: StrapiResponse<StrapiProject> = await projectRes.json();
  const postJson: StrapiResponse<StrapiPost> = await postRes.json();

  const projects = projectJson.data.map((item) => ({
    id: item.id,
    documentId: item.documentId,
    title: item.title,
    description: item.description,
    image: item.image?.url
      ? `${item.image.url}`
      : '/images/no-image.png',
    url: item.url,
    date: item.date,
    category: item.category,
    featured: item.featured,
  }))

  const posts = postJson.data.map((post) => ({
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    body: post.body,
    date: post.date,
    image: post.image?.url
      ? `${post.image.url}`
      : '/images/no-image.png',
  }));

  return { projects, posts }
}
const HomePage = ({ loaderData }: Route.ComponentProps) => {
  const { projects, posts } = loaderData as { projects: Project[]; posts: Post[] };
  return <>
    <FeaturedProjects projects={projects} count={2} />
    <AboutPreview />
    <LatestPosts posts={posts} limit={5} />
  </>;
}

export default HomePage;


//console.log("Home page rendered");
// const now = new Date().toISOString();
// if (typeof window === "undefined") {
//   console.log("Server render at: ", now);
// }
// else {
//   console.log("Client hydration at: ", now);
// }
// console.log(window.scrollX); // window is not avaiable on server

// useEffect(() => {
//   console.log(window.scrollX);
// }, []);
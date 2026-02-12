import type { Route } from "./+types/index";
import type { Post, StrapiPost, StrapiResponse } from "../../types";
import PostCard from "~/components/PostCard";
import { useState } from "react";
import Pagination from "~/components/Pagination";
import PostFilter from "~/components/PostFilter";


export async function loader({
    request,
}: Route.LoaderArgs): Promise<{ posts: Post[] }> {

    // const url = new URL('/posts-meta.json', request.url);
    // const res = await fetch(url.href);

    const res = await fetch(
        `${import.meta.env.VITE_API_URL}/posts?populate=image&sort=date:desc`
    );



    if (!res.ok) {
        throw new Error('Failed to fetch posts');
    };

    // const data = await res.json();

    // data.sort((a: Post, b: Post) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const json: StrapiResponse<StrapiPost> = await res.json();

    const posts = json.data.map((post) => ({
        id: post.id,
        title: post.title,
        excerpt: post.excerpt,
        slug: post.slug,
        date: post.date,
        body: post.body,
        image: post.image?.url
            ? `${post.image.url}`
            : '/images/no-image.png',
    }));

    return { posts };
};

const BlogPage = ({ loaderData }: Route.ComponentProps) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const postsPerPage = 3;


    const { posts } = loaderData;

    const filteredPosts = posts.filter(post => {
        const query = searchQuery.toLowerCase();
        return post.title.toLowerCase().includes(query) || post.excerpt.toLowerCase().includes(query);
    });

    //calculate total pages 
    const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

    //get current page projects
    const indexOfLast = currentPage * postsPerPage; //i.e. page 1: 1*2=2, page 2: 2*2=4
    const indexOfFirst = indexOfLast - postsPerPage; //i.e. page 1: 2-2=0, page 2: 4-2=2
    const currentPosts = filteredPosts.slice(indexOfFirst, indexOfLast);

    return (<>
        <section className='max-w-3xl mx-auto mt-10 px-6 py-6 bg-gray-900'>
            <h2 className='text-3xl font-bold mb-8 text-white'>
                📝 Blog
            </h2>

            <PostFilter searchQuery={searchQuery} onSearchChange={(query) => {
                setSearchQuery(query);
                setCurrentPage(1); // Reset to first page on search
            }} />

            <div className='space-y-8'>
                {currentPosts.length === 0 ? (
                    <p className='text-gray-400 text-center'>
                        No posts found.
                    </p>
                ) : (
                    currentPosts.map((post) => {
                        return (
                            <PostCard key={post.slug} post={post} />
                        );
                    })
                )}
            </div>


            {totalPages > 1 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => setCurrentPage(page)}
                />
            )}
        </section>
    </>);
}

export default BlogPage;
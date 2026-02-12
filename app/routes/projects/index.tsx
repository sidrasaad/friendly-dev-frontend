import { useState } from "react";
import ProjectCard from "~/components/ProjectCard";
import type { Route } from "./+types/index"
import type { Project, StrapiProject, StrapiResponse } from "~/types";
import Pagination from "~/components/Pagination";
import { AnimatePresence, motion } from "framer-motion";
export function meta({ }: Route.MetaArgs) {
    return [
        { title: "The Friendly Dev | Projects" },
        { name: "description", content: "My website projects showcase" },
    ];
}

export async function loader({ request }: Route.LoaderArgs): Promise<{ projects: Project[] }> {
    console.log(import.meta.env.VITE_STRAPI_URL)
    const res = await fetch(`${import.meta.env.VITE_API_URL}/projects?populate=*`);
    //because from strapi ,, data is returning differnetly
    const json: StrapiResponse<StrapiProject> = await res.json();
    const projects = json.data.map((project: any) => ({
        id: project.id,
        documentId: project.documentId,
        title: project.title,
        description: project.description,
        image: project.image?.url
            ? `${project.image.url}`
            : '/images/no-image.png',
        url: project.url,
        date: project.date,
        category: project.category,
        featured: project.featured,
    }));
    return { projects }

}

const ProjectsPage = ({ loaderData }: Route.ComponentProps) => {


    const [selectedCategory, setSelectedCategory] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const projectsPerPage = 5;
    const { projects } = loaderData as { projects: Project[] };

    //get unique categories from projects
    const categories = ['All', ...new Set(projects.map(project => project.category))];

    //filter projects based on selected category
    const filteredProjects = selectedCategory === 'All' ? projects : projects.filter(project => project.category === selectedCategory);

    //calculate total pages 
    const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);

    //get current page projects
    const indexOfLastProject = currentPage * projectsPerPage; //i.e. page 1: 1*2=2, page 2: 2*2=4
    const indexOfFirstProject = indexOfLastProject - projectsPerPage; //i.e. page 1: 2-2=0, page 2: 4-2=2
    const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);


    return (<>
        <h2 className="text-3xl font-bold text-white mb-8 text-center">🚀 My Projects</h2>
        <AnimatePresence mode="wait" >
            <motion.div layout className='flex flex-wrap gap-2 mb-8'>
                {categories.map((category) => (
                    <button
                        key={category}
                        onClick={() => {
                            setSelectedCategory(category);
                            // Reset page number to 1 when category is changed
                            setCurrentPage(1);
                        }}
                        className={`px-3 py-1 rounded text-sm cursor-pointer
              ${selectedCategory === category
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-700 text-gray-200'
                            }`}
                    >
                        {category}
                    </button>
                ))}
            </motion.div>
        </AnimatePresence>
        <div className='grid gap-6 sm:grid-cols-2'>
            {currentProjects.map(project => (
                <motion.div key={project.id} layout>
                    <ProjectCard project={project} />
                </motion.div>
            ))}

        </div>

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </>);
}

export default ProjectsPage;
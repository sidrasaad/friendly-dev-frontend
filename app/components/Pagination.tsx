type PaginationProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {

    if (totalPages <= 1) return null; //no need to render pagination if there's only one page
    return (
        <div className='flex justify-center gap-2 mt-8'>
            {Array.from({ length: totalPages }, (_, index) => (
                <button
                    key={index + 1}
                    onClick={() => onPageChange(index + 1)}
                    className={`px-3 py-1 cursor-pointer rounded 
            ${currentPage === index + 1
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-200'
                        }`}
                >
                    {index + 1}
                </button>
            ))}
        </div>
    );
}

export default Pagination;
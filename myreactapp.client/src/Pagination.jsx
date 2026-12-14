const Pagination = ({ currentPage, totalPages, totalItems, pageSize, onPageChange }) => {
    if (totalItems === 0) {
        return <p>No records found.</p>;
    }

    return (
        <div className="pagination">
            <span>
                Showing {((currentPage - 1) * pageSize) + 1}-
                {Math.min(currentPage * pageSize, totalItems)} of {totalItems}
            </span>
            <div>
                <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    Previous
                </button>{' '}
                <span>Page {currentPage} of {totalPages}</span>{' '}
                <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default Pagination;

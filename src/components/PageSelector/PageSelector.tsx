import React from "react";
import styles from "./PageSelector.module.css";
import VectorLeft from "../../assets/pagesSelector/VectorLeft.svg";
import VectorRight from "../../assets/pagesSelector/VectorRight.svg";

interface PageSelectorProps {
  pageCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

const PageSelector: React.FC<PageSelectorProps> = ({ pageCount, currentPage, onPageChange }) => {
  const handlePrev = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < pageCount) onPageChange(currentPage + 1);
  };

  const pages = [];

  const firstPagesCount = Math.min(5, pageCount);

  for (let i = 1; i <= firstPagesCount; i++) {
    pages.push(i);
  }

  if (pageCount > 6) {
    pages.push("ellipsis");
    pages.push(pageCount);
  } else if (pageCount === 6) {
    pages.push(6);
  }

  return (
    <div className={styles.pageSelector}>
      <button onClick={handlePrev} disabled={currentPage === 1} className={styles.arrowButton}>
        <img src={VectorLeft} alt="Previous page" />
      </button>

      <div className={styles.pages}>
        {pages.map((page, index) =>
          page === "ellipsis" ? (
            <span key={"ellipsis-" + index}>...</span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page as number)}
              className={`${styles.pageButton} ${page === currentPage ? styles.active : ""}`}
              aria-current={page === currentPage ? "page" : undefined}
            >
              {page}
            </button>
          )
        )}
      </div>

      <button onClick={handleNext} disabled={currentPage === pageCount} className={styles.arrowButton}>
        <img src={VectorRight} alt="Next page" />
      </button>
    </div>
  );
};

export default PageSelector;

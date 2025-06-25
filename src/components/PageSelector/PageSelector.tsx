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

  const getPages = () => {
    const pages: (number | string)[] = [];

    if (pageCount <= 7) {
      // Мало страниц — показываем все
      for (let i = 1; i <= pageCount; i++) pages.push(i);
      return pages;
    }

    pages.push(1);

    let start = Math.max(2, currentPage - 2);
    let end = Math.min(pageCount - 1, currentPage + 2);

    if (currentPage <= 4) {
      start = 2;
      end = 6;
    } else if (currentPage >= pageCount - 3) {
      start = pageCount - 5;
      end = pageCount - 1;
    }

    if (start > 2) {
      pages.push("ellipsis");
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < pageCount - 1) {
      pages.push("ellipsis");
    }

    pages.push(pageCount);

    return pages;
  };

  const pages = getPages();

  return (
    <div className={styles.pageSelector}>
      <button onClick={handlePrev} disabled={currentPage === 1} className={styles.arrowButton}>
        <img src={VectorLeft} alt="Previous page" />
      </button>

      <div className={styles.pages}>
        {pages.map((page, index) =>
          page === "ellipsis" ? (
            <span key={"ellipsis-" + index} className={styles.ellipsis}>...</span>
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

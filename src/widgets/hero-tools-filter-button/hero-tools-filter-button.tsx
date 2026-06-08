'use client'

/**
 * Кнопка фильтров героя — те же разметка и стили, что на странице `/tools`
 * (см. tools/page.tsx: padding 8px, иконка 24×24).
 */
export function HeroToolsFilterButton({
  active,
  onClick,
}: {
  active: boolean
  onClick: () => void
}) {
  return (
    <>
      <button
        type="button"
        onClick={onClick}
        className={`filter-button ${active ? 'active' : ''}`}
        aria-label="Filterы"
      >
        <img src="/icons/filter-sort.svg" alt="" className="filter-icon" />
      </button>

      <style jsx>{`
        .filter-button {
          position: relative;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          padding: 8px;
          flex-shrink: 0;
          background: rgba(89, 67, 119, 0.26);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .filter-button:hover,
        .filter-button.active {
          background: rgba(89, 67, 119, 0.5);
        }

        .filter-icon {
          display: block;
          width: 24px;
          height: 24px;
          min-width: 24px;
          min-height: 24px;
          max-width: 24px;
          max-height: 24px;
          object-fit: contain;
          pointer-events: none;
          flex-shrink: 0;
        }
      `}</style>
    </>
  )
}

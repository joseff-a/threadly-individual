import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { AnyThread, ThreadCategory } from "../types";
import { getThreads, getCommentsByThread } from "../lib/storage";

type Filter = ThreadCategory | "ALL";

export default function ThreadList() {
  const [threads, setThreads] = useState<AnyThread[]>([]);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [commentCounts, setCommentCounts] = useState<Record<number, number>>({});
  const [tagFilter, setTagFilter] = useState<number | "ALL">("ALL");

  useEffect(() => {
    const t = getThreads();
    setThreads(t);
  }, []);

  // cComment counts
  useEffect(() => {
    const counts = Object.fromEntries(
      threads.map((t) => [t.id, getCommentsByThread(t.id).length])
    );
    setCommentCounts(counts);
  }, [threads]);

  // All tags in filter
  const allTags = Array.from(
    new Map(threads.flatMap((t) => t.tags).map((tag) => [tag.id, tag])).values()
  );

  let shown =
    filter === "ALL" ? threads : threads.filter((t) => t.category === filter);

  if (tagFilter !== "ALL") {
    shown = shown.filter((t) => t.tags.some((tag) => tag.id === tagFilter));
  }

  
  function Toolbar() {
    return (
      <div className="toolbar" style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <label>
          Filter{" "}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
          >
            <option value="ALL">All</option>
            <option value="THREAD">THREAD</option>
            <option value="QNA">QNA</option>
            <option value="AD">AD</option>
          </select>
        </label>

        <label>
          Tag{" "}
          <select
            value={tagFilter}
            onChange={(e) =>
              setTagFilter(e.target.value === "ALL" ? "ALL" : Number(e.target.value))
            }
          >
            <option value="ALL">All</option>
            {allTags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>
        </label>

        {tagFilter !== "ALL" && (
          <button
            type="button"
            className="pillButton"
            onClick={() => setTagFilter("ALL")}
          >
            Clear tag filter
          </button>
        )}
      </div>
    );
  }

  if (shown.length === 0) {
    return (
      <div>
        <Toolbar />
        <div className="empty">
          <p>
            No threads yet. Be the first to <Link to="/new">create one</Link>!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Toolbar />

      <ul className="list">
        {shown.map((t) => (
          <li key={t.id} className="card">
            <Link to={`/thread/${t.id}`} className="cardLink">
              <div className="cardHeader">
                <span className={`badge ${t.category.toLowerCase()}`}>{t.category}</span>

                {/* answered pill */}
                {t.category === "QNA" && "isAnswered" in t && t.isAnswered && (
                  <span className="pill success">Answered</span>
                )}

                {/* AD pill */}
                {t.category === "AD" && (
                  <span className="pill danger">Advertisement</span>
                )}

                <h3>{t.title}</h3>
              </div>

              <div className="meta">
                <span>
                  {new Date(t.creationDate).toLocaleString([], {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>

                <span>by {t.creator.userName}</span>
              </div>

              {/* Tags */}
              {t.tags.length > 0 && (
                <div className="tagRow" style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {t.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="tagPill"
                      style={{
                        padding: "2px 8px",
                        borderRadius: 999,
                        border: "1px solid #555",
                        background: "#222e50",
                        color: "#fff",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                      onClick={(e) => {
                        e.preventDefault(); // preventing navigation
                        setTagFilter(tag.id);
                      }}
                      title="Filter by this tag"
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

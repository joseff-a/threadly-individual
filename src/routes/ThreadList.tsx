import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { AnyThread, ThreadCategory } from "../types";
import { getThreads, getCommentsByThread } from "../lib/storage";

type Filter = ThreadCategory | "ALL";

export default function ThreadList() {
  const [threads, setThreads] = useState<AnyThread[]>([]);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [commentCounts, setCommentCounts] = useState<Record<number, number>>({});

  useEffect(() => {
    const t = getThreads();
    setThreads(t);
  }, []);

  // compute comment counts whenever threads change
  useEffect(() => {
    const counts = Object.fromEntries(
      threads.map((t) => [t.id, getCommentsByThread(t.id).length])
    );
    setCommentCounts(counts);
  }, [threads]);

  const shown =
    filter === "ALL" ? threads : threads.filter((t) => t.category === filter);

  if (shown.length === 0) {
    return (
      <div>
        <div className="toolbar">
          <label>
            Filter{" "}
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as Filter)}
            >
              <option value="ALL">All</option>
              <option value="THREAD">THREAD</option>
              <option value="QNA">QNA</option>
            </select>
          </label>
        </div>
        <div className="empty">
          <p>No threads yet. Be the first to <Link to="/new">create one</Link>!</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="toolbar">
        <label>
          Filter{" "}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
          >
            <option value="ALL">All</option>
            <option value="THREAD">THREAD</option>
            <option value="QNA">QNA</option>
          </select>
        </label>
      </div>

      <ul className="list">
        {shown.map((t) => (
          <li key={t.id} className="card">
            <Link to={`/thread/${t.id}`} className="cardLink">
              <div className="cardHeader">
                 <span className={`badge ${t.category.toLowerCase()}`}>{t.category}</span>
                 {t.category === "QNA" && (t as any).isAnswered && <span className="pill success">Answered</span>}
                 <h3>{t.title}</h3>
              </div>

              <div className="meta">
                <span>{new Date(t.creationDate).toLocaleString([], { 
                    year: "numeric", 
                    month: "2-digit", 
                    day: "2-digit", 
                    hour: "2-digit", 
                    minute: "2-digit" 
                })}</span>

                <span>by {t.creator.userName}</span>
                <span>{commentCounts[t.id] ?? 0} comments</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

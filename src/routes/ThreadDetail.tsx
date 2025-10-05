import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import type { AnyThread, Comment } from "../types";
import { isQnaThread } from "../types";
import {
  getCurrentUser,
  addComment,
  setQnaAnswer,
  getThreadById,
  getCommentsByThread,
  toggleThreadLock,
  deleteThread,
} from "../lib/storage";

export default function ThreadDetail() {
  const params = useParams();
  const navigate = useNavigate();
  const id = Number(params.id);

  const [thread, setThread] = useState<AnyThread | undefined>();
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");

  useEffect(() => {
    setThread(getThreadById(id));
    setComments(getCommentsByThread(id));
  }, [id]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || !thread) return;

    const me = getCurrentUser();
    if (!me) {
      alert("You must be logged in to comment.");
      return;
    }
    if (thread.locked) {
      alert("Thread is locked.");
      return;
    }

    const newComment = addComment({
      threadId: id,
      content: trimmed,
      creator: me,
    });

    setComments((prev) => [...prev, newComment]);
    setContent("");
  }

  function handleMark(commentId: number) {
    if (!thread) return;
    const me = getCurrentUser();
    const canMark = !!me && (me.isModerator || me.id === thread.creator.id);
    if (!canMark) {
      alert("Only the thread creator or a moderator can mark an answer.");
      return;
    }
    const updated = setQnaAnswer(id, commentId);
    if (updated) setThread(updated);
  }

  function handleUnmark() {
    if (!thread) return;
    const me = getCurrentUser();
    const canMark = !!me && (me.isModerator || me.id === thread.creator.id);
    if (!canMark) {
      alert("Only the thread creator or a moderator can unmark the answer.");
      return;
    }
    const updated = setQnaAnswer(id, null);
    if (updated) setThread(updated);
  }

  function handleToggleLock() {
    if (!thread) return;
    const me = getCurrentUser();
    if (!me || !me.isModerator) {
      alert("Only moderators can lock/unlock threads.");
      return;
    }
    const updated = toggleThreadLock(id, !thread.locked, me);
    if (updated) setThread(updated);
  }

  function handleDeleteThread() {
    const me = getCurrentUser();
    if (!me || !me.isModerator) {
      alert("Only moderators can delete threads.");
      return;
    }
    if (!thread) return;

    if (!confirm("Delete this thread? This cannot be undone.")) return;

    deleteThread(thread.id);
    navigate("/"); // to go back to thread list
  }

  if (!thread) {
    return (
      <div className="empty">
        <p>
          Thread not found. <Link to="/">Go back</Link>.
        </p>
      </div>
    );
  }

  const isQna = isQnaThread(thread);
  const acceptedId = isQna ? thread.commentAnswerId : undefined;

  return (
    <article className="detail">
      <header className="detailHeader">
        <span className={`badge ${thread.category.toLowerCase()}`}>
          {thread.category}
        </span>
        {isQna && thread.isAnswered && (
          <span className="pill success">Answered</span>
        )}
        {thread.locked && <span className="pill danger">Locked</span>}

        <h2>{thread.title}</h2>
        <div className="meta">
          <span>
            {new Date(thread.creationDate).toLocaleString([], {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          <span>by {thread.creator.userName}</span>
        </div>

        {/* Only moderator */}
        {getCurrentUser()?.isModerator && (
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            <button type="button" className="pillButton" onClick={handleToggleLock}>
              {thread.locked ? "Unlock thread" : "Lock thread"}
            </button>
            <button
              type="button"
              className="pillButton logout"
              onClick={handleDeleteThread}
            >
              Delete thread
            </button>
          </div>
        )}

      </header>
      <p className="description">{thread.description}</p>
    
      <section className="comments">
        <h3>Comments ({comments.length})</h3>

        {thread.category === "AD" ? (
          <p className="muted">Advertisement — comments are disabled.</p>
        ) : comments.length === 0 ? (
          <p className="muted">No comments yet.</p>
        ) : (
          <ul className="commentList">
            {comments.map((c) => {
              const isAccepted = isQna && acceptedId === c.id;
              return (
                <li
                  key={c.id}
                  className={`comment ${isAccepted ? "accepted" : ""}`}
                >
                  <p>{c.content}</p>
                  <div className="meta small">
                    by {c.creator.userName} ·{" "}
                    {new Date(
                      c.creationDate ?? new Date(c.id).toISOString()
                    ).toLocaleString([], {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>

                  {isQna && (
                    <div className="commentActions">
                      {isAccepted ? (
                        <>
                          <span className="pill success">Accepted Answer</span>
                          <button type="button" onClick={handleUnmark}>
                            Unmark
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => handleMark(c.id)}>
                          Mark as answer
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {/* Comment form */}
        {thread.category !== "AD" && !thread.locked && (
          <form onSubmit={handleSubmit} className="form">
            <label>
              Add a comment
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                placeholder="Write something..."
                required
              />
            </label>
            <button type="submit" className="pillButton">Post Comment</button>
          </form>
        )}
        {thread.locked && (
          <p className="muted">Thread is locked. No new comments allowed.</p>
        )}
      </section>
    </article>
  );
}

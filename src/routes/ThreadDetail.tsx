import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { AnyThread, Comment } from "../types";
import { CURRENT_USER, isQnaThread } from "../types";
import { addComment, getCommentsByThread, getThreadById, setQnaAnswer } from "../lib/storage";

export default function ThreadDetail() {
  const params = useParams();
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
    const newComment = addComment({ threadId: id, content: trimmed, creator: CURRENT_USER });
    setComments((prev) => [...prev, newComment]);
    setContent("");
  }

  function handleMark(commentId: number) {
    const updated = setQnaAnswer(id, commentId);
    if (updated) setThread(updated);
  }

  function handleUnmark() {
    const updated = setQnaAnswer(id, null);
    if (updated) setThread(updated);
  }

  if (!thread) {
    return (
      <div className="empty">
        <p>Thread not found. <Link to="/">Go back</Link>.</p>
      </div>
    );
  }

  const isQna = isQnaThread(thread);
  const acceptedId = isQna ? thread.commentAnswerId : undefined;

  return (
    <article className="detail">
      <header className="detailHeader">
        <span className={`badge ${thread.category.toLowerCase()}`}>{thread.category}</span>
        {isQna && thread.isAnswered && <span className="pill success">Answered</span>}
        <h2>{thread.title}</h2>
        <div className="meta">
          <span>{new Date(thread.creationDate).toLocaleString([], { 
             year: "numeric", 
             month: "2-digit", 
             day: "2-digit", 
             hour: "2-digit", 
             minute: "2-digit" 
            })}</span>

          <span>by {thread.creator.userName}</span>
        </div>
      </header>

      <p className="description">{thread.description}</p>

      <section className="comments">
        <h3>Comments ({comments.length})</h3>
        {comments.length === 0 ? (
          <p className="muted">No comments yet.</p>
        ) : (
          <ul className="commentList">
            {comments.map((c) => {
              const isAccepted = isQna && acceptedId === c.id;
              return (
                <li key={c.id} className={`comment ${isAccepted ? "accepted" : ""}`}>
                  <p>{c.content}</p>
                  <div className="meta small">
  by {c.creator.userName} ·{" "}
  {new Date(c.creationDate ?? new Date(c.id).toISOString()).toLocaleString([], {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  })}
</div>


                  {isQna && (
                    <div className="commentActions">
                      {isAccepted ? (
                        <>
                          <span className="pill success">Accepted Answer</span>
                          <button type="button" onClick={handleUnmark}>Unmark</button>
                        </>
                      ) : (
                        <button type="button" onClick={() => handleMark(c.id)}>Mark as answer</button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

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
          <button type="submit">Post Comment</button>
        </form>
      </section>
    </article>
  );
}

import type { ChangeEvent, FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ThreadCategory } from "../types";
import { CURRENT_USER } from "../types";
import { addThread } from "../lib/storage";

export default function CreateThread() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ThreadCategory>("THREAD");
  const [description, setDescription] = useState("");

  function onCategoryChange(e: ChangeEvent<HTMLSelectElement>) {
    setCategory(e.target.value as ThreadCategory);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const thread = addThread({
      title: title.trim(),
      category,
      description: description.trim(),
      creator: CURRENT_USER,
    });
    navigate(`/thread/${thread.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Create a new thread</h2>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>

      <label>
        Category
        <select value={category} onChange={onCategoryChange}>
          <option value="THREAD">THREAD</option>
          <option value="QNA">QNA</option>
        </select>
      </label>

      <label>
        Description
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6} required />
      </label>

      <button type="submit">Create</button>
    </form>
  );
}

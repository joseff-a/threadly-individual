import type { ChangeEvent, FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addThread, getCurrentUser, newId } from "../lib/storage";
import type { ThreadCategory, ThreadTag } from "../types";

export default function CreateThread() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ThreadCategory>("THREAD");
  const [description, setDescription] = useState("");

  const [tagsText, setTagsText] = useState("");
  const [adLink, setAdLink] = useState("");

  function onCategoryChange(e: ChangeEvent<HTMLSelectElement>) {
    setCategory(e.target.value as ThreadCategory);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) {
      alert("You must be logged in to create a thread.");
      return;
    }

    if (!title.trim() || !description.trim()) return;
    if (category === "AD" && !adLink.trim()) {
      alert("Please provide an advertisement link.");
      return;
    }

    const tags: ThreadTag[] = tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((name) => ({ id: newId(), name })); // id

    const thread = addThread({
      title: title.trim(),
      category,
      description: description.trim(),
      creator: user,
      tags,
      adLink: category === "AD" ? adLink.trim() : undefined,
    });

    navigate(`/thread/${thread.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Create a new thread</h2>

      <label>
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </label>

      <label>
        Category
        <select value={category} onChange={onCategoryChange}>
          <option value="THREAD">THREAD</option>
          <option value="QNA">QNA</option>
          <option value="AD">AD</option>
        </select>
      </label>

      <label>
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          required
        />
      </label>

      <label>
        Tags (comma separated)
        <input
          type="text"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
          placeholder="e.g. react,typescript,frontend"
        />
      </label>

      {category === "AD" && (
        <label>
          Advertisement link
          <input
            type="url"
            value={adLink}
            onChange={(e) => setAdLink(e.target.value)}
            placeholder="https://example.com"
            required
          />
        </label>
      )}

      <button type="submit" className="pillButton">Create</button>
    </form>
  );
}

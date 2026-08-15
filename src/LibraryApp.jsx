import React, { useState, useMemo } from "react";

// ---------------------------------------------------------------------------
// Starting data. Each book has a "call number" like a real library catalog,
// and a "dueDate" that is only set while the book is checked out.
// ---------------------------------------------------------------------------
const STARTING_BOOKS = [
  { id: 1, title: "Pride and Prejudice", author: "Jane Austen", genre: "Fiction", callNumber: "FIC AUS", checkedOut: false, dueDate: null },
  { id: 2, title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science", callNumber: "SCI HAW", checkedOut: true, dueDate: "2026-08-22" },
  { id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", callNumber: "FAN TOL", checkedOut: false, dueDate: null },
  { id: 4, title: "Sapiens", author: "Yuval Noah Harari", genre: "History", callNumber: "HIS HAR", checkedOut: false, dueDate: null },
  { id: 5, title: "The Name of the Wind", author: "Patrick Rothfuss", genre: "Fantasy", callNumber: "FAN ROT", checkedOut: true, dueDate: "2026-08-19" },
  { id: 6, title: "Silent Spring", author: "Rachel Carson", genre: "Science", callNumber: "SCI CAR", checkedOut: false, dueDate: null },
  { id: 7, title: "Beloved", author: "Toni Morrison", genre: "Fiction", callNumber: "FIC MOR", checkedOut: false, dueDate: null },
  { id: 8, title: "Cosmos", author: "Carl Sagan", genre: "Science", callNumber: "SCI SAG", checkedOut: false, dueDate: null },
];

const GENRES = ["All genres", "Fiction", "Fantasy", "Science", "History"];

// Turns a genre string into three letters for a call number, e.g. "Fiction" -> "FIC"
function genrePrefix(genre) {
  return genre.slice(0, 3).toUpperCase();
}

// Turns an author's last name into three letters for a call number
function authorPrefix(author) {
  const lastName = author.trim().split(" ").pop();
  return lastName.slice(0, 3).toUpperCase();
}

// Returns a date 14 days from today, formatted as YYYY-MM-DD
function twoWeeksFromNow() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split("T")[0];
}

export default function LibraryApp() {
  const [books, setBooks] = useState(STARTING_BOOKS);
  const [searchTerm, setSearchTerm] = useState("");
  const [genreFilter, setGenreFilter] = useState("All genres");
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form fields for adding a new book
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newGenre, setNewGenre] = useState("Fiction");

  // Toggle a book between checked out and available
  function toggleCheckout(id) {
    setBooks((prev) =>
      prev.map((book) =>
        book.id === id
          ? {
              ...book,
              checkedOut: !book.checkedOut,
              dueDate: !book.checkedOut ? twoWeeksFromNow() : null,
            }
          : book
      )
    );
  }

  // Add a new book to the catalog
  function handleAddBook(e) {
    e.preventDefault();
    if (!newTitle.trim() || !newAuthor.trim()) return;

    const nextId = Math.max(0, ...books.map((b) => b.id)) + 1;
    const callNumber = `${genrePrefix(newGenre)} ${authorPrefix(newAuthor)}`;

    setBooks((prev) => [
      ...prev,
      {
        id: nextId,
        title: newTitle.trim(),
        author: newAuthor.trim(),
        genre: newGenre,
        callNumber,
        checkedOut: false,
        dueDate: null,
      },
    ]);

    setNewTitle("");
    setNewAuthor("");
    setNewGenre("Fiction");
    setShowAddForm(false);
  }

  // Remove a book from the catalog
  function removeBook(id) {
    setBooks((prev) => prev.filter((book) => book.id !== id));
  }

  // Filter the catalog based on search box, genre dropdown, and availability toggle
  const visibleBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesSearch =
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre = genreFilter === "All genres" || book.genre === genreFilter;
      const matchesAvailability = !showAvailableOnly || !book.checkedOut;
      return matchesSearch && matchesGenre && matchesAvailability;
    });
  }, [books, searchTerm, genreFilter, showAvailableOnly]);

  const availableCount = books.filter((b) => !b.checkedOut).length;

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500;600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap');
      `}</style>

      {/* ---------- Header ---------- */}
      <header style={styles.header}>
        <div>
          <p style={styles.eyebrow}>Card catalog</p>
          <h1 style={styles.title}>Elm Street Library</h1>
        </div>
        <div style={styles.countBadge}>
          <span style={styles.countNumber}>{availableCount}</span>
          <span style={styles.countLabel}>of {books.length} on the shelf</span>
        </div>
      </header>

      {/* ---------- Controls ---------- */}
      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search by title or author..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.searchInput}
        />

        <select
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          style={styles.select}
        >
          {GENRES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <label style={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={showAvailableOnly}
            onChange={(e) => setShowAvailableOnly(e.target.checked)}
          />
          Available only
        </label>

        <button style={styles.addButton} onClick={() => setShowAddForm((v) => !v)}>
          {showAddForm ? "Cancel" : "+ Add book"}
        </button>
      </div>

      {/* ---------- Add book form ---------- */}
      {showAddForm && (
        <form onSubmit={handleAddBook} style={styles.addForm}>
          <input
            type="text"
            placeholder="Book title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            style={styles.formInput}
            required
          />
          <input
            type="text"
            placeholder="Author name"
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            style={styles.formInput}
            required
          />
          <select
            value={newGenre}
            onChange={(e) => setNewGenre(e.target.value)}
            style={styles.select}
          >
            {GENRES.filter((g) => g !== "All genres").map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <button type="submit" style={styles.saveButton}>Add to shelf</button>
        </form>
      )}

      {/* ---------- Catalog grid ---------- */}
      {visibleBooks.length === 0 ? (
        <p style={styles.emptyState}>No books match your search.</p>
      ) : (
        <div style={styles.grid}>
          {visibleBooks.map((book) => (
            <div key={book.id} style={styles.card}>
              <div style={styles.callNumber}>{book.callNumber}</div>

              <h3 style={styles.bookTitle}>{book.title}</h3>
              <p style={styles.bookAuthor}>{book.author}</p>
              <p style={styles.bookGenre}>{book.genre}</p>

              <div style={styles.cardFooter}>
                {book.checkedOut ? (
                  <div style={styles.stamp}>
                    <span style={styles.stampText}>Due {book.dueDate}</span>
                  </div>
                ) : (
                  <span style={styles.availableTag}>Available</span>
                )}
              </div>

              <div style={styles.cardActions}>
                <button style={styles.toggleButton} onClick={() => toggleCheckout(book.id)}>
                  {book.checkedOut ? "Return" : "Check out"}
                </button>
                <button style={styles.removeButton} onClick={() => removeBook(book.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Styles. Kept as plain objects so the component logic above stays readable.
// ---------------------------------------------------------------------------
const styles = {
  page: {
    fontFamily: "'Inter', sans-serif",
    background: "#F7F4EC",
    minHeight: "100vh",
    padding: "40px 32px 64px",
    color: "#232B22",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    maxWidth: "1000px",
    margin: "0 auto 32px",
    borderBottom: "2px solid #22392C",
    paddingBottom: "20px",
  },
  eyebrow: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: "12px",
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#8A6A34",
    margin: "0 0 4px",
  },
  title: {
    fontFamily: "'Source Serif 4', serif",
    fontWeight: 600,
    fontSize: "34px",
    margin: 0,
    color: "#22392C",
  },
  countBadge: {
    textAlign: "right",
  },
  countNumber: {
    fontFamily: "'Source Serif 4', serif",
    fontSize: "28px",
    fontWeight: 600,
    color: "#8A6A34",
    display: "block",
  },
  countLabel: {
    fontSize: "13px",
    color: "#5A5A52",
  },
  controls: {
    maxWidth: "1000px",
    margin: "0 auto 20px",
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    alignItems: "center",
  },
  searchInput: {
    flex: "1 1 240px",
    padding: "10px 14px",
    borderRadius: "6px",
    border: "1px solid #C9C2AE",
    fontSize: "14px",
    fontFamily: "'Inter', sans-serif",
    background: "#FFFFFF",
  },
  select: {
    padding: "10px 14px",
    borderRadius: "6px",
    border: "1px solid #C9C2AE",
    fontSize: "14px",
    fontFamily: "'Inter', sans-serif",
    background: "#FFFFFF",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "14px",
    color: "#3D3D36",
  },
  addButton: {
    padding: "10px 16px",
    borderRadius: "6px",
    border: "1px solid #22392C",
    background: "#22392C",
    color: "#F7F4EC",
    fontSize: "14px",
    fontWeight: 500,
    cursor: "pointer",
  },
  addForm: {
    maxWidth: "1000px",
    margin: "0 auto 28px",
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    background: "#FFFFFF",
    border: "1px solid #C9C2AE",
    borderRadius: "8px",
    padding: "16px",
  },
  formInput: {
    flex: "1 1 200px",
    padding: "10px 14px",
    borderRadius: "6px",
    border: "1px solid #C9C2AE",
    fontSize: "14px",
    fontFamily: "'Inter', sans-serif",
  },
  saveButton: {
    padding: "10px 16px",
    borderRadius: "6px",
    border: "none",
    background: "#8A6A34",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: 500,
    cursor: "pointer",
  },
  emptyState: {
    maxWidth: "1000px",
    margin: "40px auto",
    textAlign: "center",
    color: "#8A8A7C",
    fontSize: "15px",
  },
  grid: {
    maxWidth: "1000px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
    gap: "18px",
  },
  card: {
    background: "#FFFDF8",
    border: "1px solid #D8D2BE",
    borderRadius: "4px",
    padding: "16px 18px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 1px 0 rgba(0,0,0,0.03)",
  },
  callNumber: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: "11px",
    letterSpacing: "0.06em",
    color: "#8A6A34",
    marginBottom: "10px",
  },
  bookTitle: {
    fontFamily: "'Source Serif 4', serif",
    fontSize: "18px",
    fontWeight: 600,
    margin: "0 0 4px",
    color: "#22392C",
  },
  bookAuthor: {
    fontSize: "13px",
    color: "#4A4A42",
    margin: "0 0 2px",
  },
  bookGenre: {
    fontSize: "12px",
    color: "#8A8A7C",
    margin: "0 0 14px",
  },
  cardFooter: {
    marginTop: "auto",
    marginBottom: "10px",
  },
  availableTag: {
    fontSize: "12px",
    fontWeight: 600,
    color: "#2E6B45",
    background: "#E4EFE6",
    padding: "3px 9px",
    borderRadius: "4px",
  },
  stamp: {
    display: "inline-block",
    border: "1.5px solid #A34A3A",
    borderRadius: "3px",
    padding: "3px 9px",
    transform: "rotate(-2deg)",
  },
  stampText: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: "11px",
    fontWeight: 500,
    color: "#A34A3A",
    letterSpacing: "0.02em",
  },
  cardActions: {
    display: "flex",
    gap: "8px",
  },
  toggleButton: {
    flex: 1,
    padding: "8px 10px",
    borderRadius: "5px",
    border: "1px solid #22392C",
    background: "#22392C",
    color: "#F7F4EC",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  },
  removeButton: {
    padding: "8px 10px",
    borderRadius: "5px",
    border: "1px solid #D8D2BE",
    background: "transparent",
    color: "#8A8A7C",
    fontSize: "13px",
    cursor: "pointer",
  },
};

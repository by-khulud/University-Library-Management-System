import { useEffect, useMemo, useState } from "react";
import api from "./services/api";
import {
  LayoutDashboard, BookOpen, Users, ArrowLeftRight, Tags,
  ChartNoAxesCombined, Settings, Search, Bell, Plus, Menu,
  X, ChevronDown, ChevronRight, BookMarked, Library,
  TrendingUp, TrendingDown, Clock3, CircleCheck, AlertCircle,
  MoreHorizontal, Pencil, Trash2, Eye, CalendarDays, Filter,
  Download, UserRound, LogOut, Bookmark, GraduationCap,
  RotateCcw, Check, Sparkles, Mail, Phone, MapPin, Moon,
  Sun, ShieldCheck, HelpCircle, ArrowUpRight, BookCopy
} from "lucide-react";
import "./App.css";

const initialBooks = [
  { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", category: "Fiction", isbn: "9780743273565", copies: 12, available: 8, status: "Available" },
  { id: 2, title: "Atomic Habits", author: "James Clear", category: "Self Development", isbn: "9780735211292", copies: 10, available: 3, status: "Available" },
  { id: 3, title: "Clean Code", author: "Robert C. Martin", category: "Technology", isbn: "9780132350884", copies: 8, available: 0, status: "Borrowed" },
  { id: 4, title: "Educated", author: "Tara Westover", category: "Biography", isbn: "9780399590504", copies: 7, available: 5, status: "Available" },
  { id: 5, title: "The Silent Patient", author: "Alex Michaelides", category: "Mystery", isbn: "9781250301697", copies: 6, available: 2, status: "Available" },
  { id: 6, title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Technology", isbn: "9780262046305", copies: 9, available: 4, status: "Available" },
  { id: 7, title: "Pride and Prejudice", author: "Jane Austen", category: "Fiction", isbn: "9780141439518", copies: 5, available: 5, status: "Available" },
];

const initialMembers = [
  { id: 1, name: "Sarah Johnson", email: "sarah.j@email.com", phone: "+966 55 123 4567", type: "Student", joined: "2026-09-12", status: "Active" },
  { id: 2, name: "Ahmed Mohammed", email: "ahmed.m@email.com", phone: "+966 54 234 5678", type: "Student", joined: "2026-09-18", status: "Active" },
  { id: 3, name: "Emily Davis", email: "emily.d@email.com", phone: "+966 50 345 6789", type: "Faculty", joined: "2026-08-25", status: "Active" },
  { id: 4, name: "Omar Abdullah", email: "omar.a@email.com", phone: "+966 56 456 7890", type: "Student", joined: "2026-10-02", status: "Active" },
  { id: 5, name: "Lina Hassan", email: "lina.h@email.com", phone: "+966 55 567 8901", type: "Faculty", joined: "2026-10-14", status: "Inactive" },
];

const initialLoans = [
  { id: 1, book: "The Great Gatsby", member: "Sarah Johnson", borrowed: "2026-11-25", due: "2026-12-08", status: "Borrowed" },
  { id: 2, book: "Atomic Habits", member: "Ahmed Mohammed", borrowed: "2026-11-22", due: "2026-12-05", status: "Borrowed" },
  { id: 3, book: "Clean Code", member: "Emily Davis", borrowed: "2026-11-15", due: "2026-11-29", status: "Overdue" },
  { id: 4, book: "Educated", member: "Omar Abdullah", borrowed: "2026-11-28", due: "2026-12-12", status: "Borrowed" },
  { id: 5, book: "The Silent Patient", member: "Lina Hassan", borrowed: "2026-11-10", due: "2026-11-24", status: "Returned" },
];

const initialCategories = [
  { name: "Fiction", count: 124, color: "#b58b56" },
  { name: "Technology", count: 86, color: "#537b68" },
  { name: "Science", count: 72, color: "#829b85" },
  { name: "Biography", count: 54, color: "#b4a17c" },
  { name: "Self Development", count: 43, color: "#8b9b72" },
  { name: "Mystery", count: 38, color: "#788b9a" },
];

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Books", icon: BookOpen },
  { label: "Members", icon: Users },
  { label: "Borrowing", icon: ArrowLeftRight },
  { label: "Categories", icon: Tags },
  { label: "Reports", icon: ChartNoAxesCombined },
];

function IconButton({ children, onClick, title }) {
  return (
    <button
      type="button"
      className="icon-button"
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  );
}

function Status({ children }) {
  const value = children.toLowerCase();
  return <span className={`status status-${value}`}>{children}</span>;
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-heading">
          <h2>{title}</h2>
          <IconButton onClick={onClose}><X size={19} /></IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}
function Field({ label, value, onChange, placeholder, type = "text", options }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      {options ? (
        <select value={value} onChange={e => onChange(e.target.value)}>
          {options.map(option => (
            typeof option === "object" ? (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ) : (
              <option key={option} value={option}>
                {option}
              </option>
            )
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder || ""}
        />
      )}
    </label>
  );
}
function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [books, setBooks] = useState(initialBooks);
  const [editingBook, setEditingBook] = useState(null);
useEffect(() => {
  api.get("/books/read.php")
    .then(response => setBooks(response.data.data))
    .catch(error => console.error("Error fetching books:", error));

  api.get("/categories/read.php")
    .then(response => setCategories(response.data.data))
    .catch(error => console.error("Error fetching categories:", error));
  api.get("/borrowings/read.php")
    .then(response => {
      const borrowings = response.data.data.map(item => ({
        id: item.BorrowID,
        book: item.BookTitle,
        member: item.BorrowerName,
        borrowed: item.BorrowDate,
        due: item.DueDate,
        status: item.ReturnDate
          ? "Returned"
          : item.DueDate < new Date().toISOString().slice(0, 10)
            ? "Overdue"
            : "Borrowed",
      }));

      setLoans(borrowings);
    })
    .catch(error => console.error("Error fetching borrowings:", error));
  Promise.all([
    api.get("/students/read.php"),
    api.get("/staff/read.php")
  ])
    .then(([studentsResponse, staffResponse]) => {
      const students = studentsResponse.data.data.map(student => ({
        id: student.StudentID,
        name: student.Name,
        email: student.Email,
        phone: student.Phone,
        type: "Student",
        status: "Active",
      }));

      const staff = staffResponse.data.data.map(member => ({
        id: member.StaffID,
        name: member.Name,
        email: member.Email,
        phone: member.Phone,
        type: "Staff",
        status: "Active",
      }));

      setMembers([...students, ...staff]);
    })
    .catch(error => console.error("Error fetching members:", error));
}, []);
 const [members, setMembers] = useState([]);
 const [loans, setLoans] = useState([]);
  const [categories, setCategories] = useState(initialCategories);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [notice, setNotice] = useState("");
 const [bookForm, setBookForm] = useState({
  title: "",
  author: "",
  categoryId: "",
  isbn: "",
  copies: "1"
});
  const [memberForm, setMemberForm] = useState({ name: "", email: "", phone: "", type: "Student" });
  const [loanForm, setLoanForm] = useState({
  book: "",
  member: "",
  due: "",
});
  const [categoryForm, setCategoryForm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [today, setToday] = useState(new Date());
  const [notifications, setNotifications] = useState({
    overdue: true,
    borrowing: true,
    returns: true,
    lowAvailability: true,
  });
  const [adminProfile, setAdminProfile] = useState({ name: "Admin Librarian", email: "admin@leaflibrary.com" });
  const [profileForm, setProfileForm] = useState(adminProfile);
  const [passwordForm, setPasswordForm] = useState({ current: "", next: "", confirm: "" });

  useEffect(() => {
    const updateDate = () => setToday(new Date());
    updateDate();
    const timer = window.setInterval(updateDate, 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const totalCopies = books.reduce((sum, book) => sum + Number(book.copies), 0);
  const availableCopies = books.reduce((sum, book) => sum + Number(book.available), 0);
  const activeLoans = loans.filter(loan => loan.status === "Borrowed" || loan.status === "Overdue").length;
  const overdueLoans = loans.filter(loan => loan.status === "Overdue").length;

  const filteredBooks = useMemo(() => books.filter(book =>
    `${book.title} ${book.author} ${book.category} ${book.isbn}`.toLowerCase().includes(search.toLowerCase())
  ), [books, search]);

  const filteredMembers = useMemo(() => members.filter(member =>
    `${member.name} ${member.email} ${member.type}`.toLowerCase().includes(search.toLowerCase())
  ), [members, search]);

  const filteredLoans = useMemo(() => loans.filter(loan =>
    `${loan.book} ${loan.member} ${loan.status}`.toLowerCase().includes(search.toLowerCase())
  ), [loans, search]);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  }

  function navigate(page) {
    setActivePage(page);
    setSearch("");
    setSidebarOpen(false);
  }

  
async function addBook(e) {
  e.preventDefault();
console.log("ADD BOOK BUTTON WORKS");
  if (
    !bookForm.title.trim() ||
    !bookForm.author.trim() ||
    !bookForm.categoryId
  ) return;

  const copies = Math.max(1, Number(bookForm.copies) || 1);

  try {
    const response = await api.post("/books/create.php", {
      title: bookForm.title.trim(),
      author: bookForm.author.trim(),
      categoryId: Number(bookForm.categoryId),
      isbn: bookForm.isbn.trim(),
      publisher: "",
      yearPublished: null,
      copies
    });

    const newBook = response.data.data;

    setBooks(current => [...current, newBook]);

    setBookForm({
      title: "",
      author: "",
      categoryId: "",
      isbn: "",
      copies: "1"
    });

    setModal(null);
    showNotice("Book added successfully");

  } catch (error) {
    console.error("Error adding book:", error);
    showNotice(
      error.response?.data?.error?.message || "Failed to add book"
    );
  }
}
async function deleteBook(id) {
  try {
    await api.delete(`/books/delete.php?id=${id}`);

    setBooks(current => current.filter(book => book.id !== id));

    showNotice("Book removed successfully");
  } catch (error) {
    console.error("Error deleting book:", error);

    showNotice(
      error.response?.data?.error?.message || "Failed to delete book"
    );
  }
}
async function updateBook(id, updatedData) {
  try {
    await api.patch(`/books/update.php?id=${id}`, {
      Title: updatedData.title,
      Author: updatedData.author,
      ISBN: updatedData.isbn,
      CategoryID: Number(updatedData.categoryId),
      TotalCopies: Number(updatedData.copies),
    });

    const response = await api.get("/books/read.php");

    setBooks(response.data.data);

    setModal(null);
    setEditingBook(null);

    showNotice("Book updated successfully");

  } catch (error) {
    console.error("Error updating book:", error);

    showNotice(
      error.response?.data?.error?.message ||
      "Failed to update book"
    );
  }
}

 async function addMember(e) {
  e.preventDefault();

  if (!memberForm.name.trim() || !memberForm.email.trim()) return;

  const payload = {
    Name: memberForm.name,
    Email: memberForm.email,
    Phone: memberForm.phone || null,
  };

  const endpoint =
    memberForm.type === "Student"
      ? "/students/create.php"
      : "/staff/create.php";

  try {
    await api.post(endpoint, payload);

    const [studentsResponse, staffResponse] = await Promise.all([
      api.get("/students/read.php"),
      api.get("/staff/read.php"),
    ]);

    const students = studentsResponse.data.data.map(student => ({
      id: student.StudentID,
      name: student.Name,
      email: student.Email,
      phone: student.Phone,
      type: "Student",
      status: "Active",
    }));

    const staff = staffResponse.data.data.map(member => ({
      id: member.StaffID,
      name: member.Name,
      email: member.Email,
      phone: member.Phone,
      type: "Staff",
      status: "Active",
    }));

    setMembers([...students, ...staff]);

    setMemberForm({
      name: "",
      email: "",
      phone: "",
      type: "Student",
    });

    setModal(null);
    showNotice("Member added successfully");

  } catch (error) {
    console.error("Error adding member:", error);
    showNotice(
      error.response?.data?.error?.message ||
      "Failed to add member"
    );
  }
}

async function deleteMember(id) {
  const member = members.find(item => item.id === id);

  if (!member) return;

  const endpoint =
    member.type === "Student"
      ? "/students/delete.php"
      : "/staff/delete.php";

  try {
    await api.delete(`${endpoint}?id=${id}`);

    setMembers(current =>
      current.filter(item => item.id !== id)
    );

    showNotice("Member removed");

  } catch (error) {
    console.error("Error deleting member:", error);
    showNotice(
      error.response?.data?.error?.message ||
      "Failed to delete member"
    );
  }
}

 
async function addLoan(e) {
  e.preventDefault();

  const book = books.find(
    item => String(item.id) === loanForm.book
  );

  if (
    !book ||
    Number(book.available) < 1 ||
    !book.availableCopyId ||
    !loanForm.member ||
    !loanForm.due
  ) {
    showNotice("Please complete all fields.");
    return;
  }

  const [memberType, memberId] = loanForm.member.split(":");

  const payload = {
    CopyID: Number(book.availableCopyId),
    StudentID: memberType === "Student" ? Number(memberId) : null,
    StaffID: memberType === "Staff" ? Number(memberId) : null,
    BorrowDate: new Date().toISOString().slice(0, 10),
    DueDate: loanForm.due,
  };

  try {
    await api.post("/borrowings/create.php", payload);

    const [booksResponse, borrowingsResponse] = await Promise.all([
      api.get("/books/read.php"),
      api.get("/borrowings/read.php"),
    ]);

    setBooks(booksResponse.data.data);

    const updatedLoans = borrowingsResponse.data.data.map(item => ({
      id: item.BorrowID,
      book: item.BookTitle,
      member: item.BorrowerName,
      borrowed: item.BorrowDate,
      due: item.DueDate,
      status: item.ReturnDate
        ? "Returned"
        : item.DueDate < new Date().toISOString().slice(0, 10)
          ? "Overdue"
          : "Borrowed",
    }));

    setLoans(updatedLoans);
    setLoanForm({ book: "", member: "", due: "" });
    setModal(null);
    showNotice("New borrowing recorded");

  } catch (error) {
    console.error("Error creating borrowing:", error);
    showNotice(
      error.response?.data?.message || "Could not record borrowing"
    );
  }
}


 
async function returnLoan(loan) {
  if (loan.status === "Returned") return;

  try {
    await api.patch(`/borrowings/update.php?id=${loan.id}`, {
      ReturnDate: new Date().toISOString().slice(0, 10),
      Status: "Returned",
    });

    const [booksResponse, borrowingsResponse] = await Promise.all([
      api.get("/books/read.php"),
      api.get("/borrowings/read.php"),
    ]);

    setBooks(booksResponse.data.data);

    const updatedLoans = borrowingsResponse.data.data.map(item => ({
      id: item.BorrowID,
      book: item.BookTitle,
      member: item.BorrowerName,
      borrowed: item.BorrowDate,
      due: item.DueDate,
      status: item.ReturnDate
        ? "Returned"
        : item.DueDate < new Date().toISOString().slice(0, 10)
          ? "Overdue"
          : "Borrowed",
    }));

    setLoans(updatedLoans);
    showNotice("Book returned successfully");

  } catch (error) {
    console.error("Error returning book:", error);
    showNotice(
      error.response?.data?.message || "Could not return book"
    );
  }
}


  function addCategory(e) {
    e.preventDefault();
    if (!categoryForm.trim()) return;
    setCategories(current => [...current, { name: categoryForm.trim(), count: 0, color: "#829b85" }]);
    setCategoryForm("");
    setModal(null);
    showNotice("Category added");
  }

  function openCategoryCollection(categoryName) {
    setSelectedCategory(categoryName);
    setModal("collection");
  }

  function saveAdminProfile(e) {
    e.preventDefault();

    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      showNotice("Please enter a name and email");
      return;
    }

    setAdminProfile(profileForm);
    setModal(null);
    showNotice("Profile updated successfully");
  }

  function changeAdminPassword(e) {
    e.preventDefault();

    if (!passwordForm.current || !passwordForm.next || !passwordForm.confirm) {
      showNotice("Please complete all password fields");
      return;
    }

    if (passwordForm.next !== passwordForm.confirm) {
      showNotice("Passwords do not match");
      return;
    }

    if (passwordForm.next.length < 8) {
      showNotice("Password must be at least 8 characters");
      return;
    }

    setPasswordForm({ current: "", next: "", confirm: "" });
    setModal(null);
    showNotice("Password form submitted. Backend connection required.");
  }

  function openBookModal() {
    setModal("book");
  }

  const pageTitle = {
    Overview: "Dashboard Overview",
    Books: "Book Collection",
    Members: "Library Members",
    Borrowing: "Borrowing & Returns",
    Categories: "Book Categories",
    Reports: "Reports & Analytics",
    Settings: "Settings",
  }[activePage];

  return (
    <div className={`app-shell ${darkMode ? "dark-mode" : ""}`}>
      {sidebarOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <BookOpen size={25} strokeWidth={1.8} />
            <span>✦</span>
          </div>

          <div>
            <strong>leaf<span>.</span></strong>
            <small>LIBRARY MANAGEMENT</small>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="nav-list">
          {navItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${activePage === item.label ? "active" : ""}`}
                onClick={() => navigate(item.label)}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>

                {item.label === "Borrowing" && overdueLoans > 0 && (
                  <i className="nav-count">{overdueLoans}</i>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-label sidebar-label-bottom">
          PREFERENCES
        </div>

        <button
          className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
          onClick={() => navigate("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-promo">
          <div className="promo-icon">
            <GraduationCap size={22} />
          </div>
          <strong>A space to grow</strong>
          <p>Every book opens a new chapter.</p>
          <span>LEARN · DISCOVER · GROW</span>
        </div>

        <div className="sidebar-user">
          <div className="avatar avatar-gold">
            {adminProfile.name
              .split(" ")
              .map(part => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>

          <div className="user-info">
            <strong>{adminProfile.name}</strong>
            <small>Administrator</small>
          </div>

          <MoreHorizontal size={19} className="user-more" />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              Workspace <ChevronRight size={14} />
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box top-search">
              <Search size={17} />

              <input
                placeholder="Search anything..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <kbd>⌘ K</kbd>
            </div>

            <IconButton
              title="Toggle theme"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </IconButton>

            <button
              className="notification-button"
              onClick={() =>
                showNotice(`${overdueLoans} overdue books need attention`)
              }
            >
              <Bell size={19} />
              <i />
            </button>

            <div className="top-avatar">
              {adminProfile.name
                .split(" ")
                .map(part => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span /> LEAF LIBRARY / {activePage.toUpperCase()}
              </div>

              <h1>{pageTitle}</h1>

              <p className="page-subtitle">
                {activePage === "Overview"
                  ? "A thoughtful overview of your library, all in one place."
                  : `Manage and explore your library ${activePage.toLowerCase()} with ease.`}
              </p>
            </div>

            <div className="heading-date">
              <CalendarDays size={16} />
              {today.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </div>
          </div>
                    {activePage === "Overview" && (
            <>
              <section className="welcome-banner">
                <div className="welcome-copy">
                  <span className="welcome-kicker">
                    <Sparkles size={14} /> YOUR LIBRARY AT A GLANCE
                  </span>

                  <h2>
                    Knowledge grows<br />
                    with every <em>page.</em>
                  </h2>

                  <p>
                    Welcome back. Here's what's happening in your library today.
                  </p>

                  <button
                    className="banner-button"
                    onClick={() => navigate("Books")}
                  >
                    Explore collection <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="banner-art">
                  <div className="art-circle art-circle-one" />
                  <div className="art-circle art-circle-two" />
                  <BookOpen size={132} strokeWidth={0.8} />
                  <span className="art-sparkle">✦</span>
                  <span className="art-leaf">❧</span>
                </div>

                <div className="banner-index">01 — 06</div>
              </section>

              <section className="stats-grid">
                <StatCard
                  icon={<BookCopy />}
                  label="Total Books"
                  value={totalCopies.toLocaleString()}
                  note="Across all categories"
                  trend="+12.8%"
                  tone="green"
                />

                <StatCard
                  icon={<ArrowLeftRight />}
                  label="Active Borrowings"
                  value={activeLoans}
                  note="Currently checked out"
                  trend="Live"
                  tone="gold"
                />

                <StatCard
                  icon={<Users />}
                  label="Total Members"
                  value={members.length}
                  note="Registered members"
                  trend="+8.2%"
                  tone="sage"
                />

                <StatCard
                  icon={<Clock3 />}
                  label="Overdue Returns"
                  value={overdueLoans}
                  note="Needs your attention"
                  trend={overdueLoans ? "Attention" : "Clear"}
                  tone="rose"
                />
              </section>

              <section className="dashboard-grid">
                <div className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="section-overline">LIBRARY ACTIVITY</span>
                      <h3>Borrowing overview</h3>
                    </div>

                    <button
                      className="text-action"
                      onClick={() => navigate("Borrowing")}
                    >
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>

                  <div className="chart-legend">
                    <span>
                      <i className="legend-dot green-dot" />
                      Borrowed
                    </span>

                    <span>
                      <i className="legend-dot gold-dot" />
                      Returned
                    </span>
                  </div>

                  <div className="bar-chart">
                    {[
                      ["Jan", 38, 23],
                      ["Feb", 54, 32],
                      ["Mar", 43, 36],
                      ["Apr", 68, 41],
                      ["May", 58, 46],
                      ["Jun", 77, 52],
                      ["Jul", 62, 43],
                      ["Aug", 88, 60],
                      ["Sep", 72, 49],
                      ["Oct", 94, 66],
                      ["Nov", 81, 57],
                      ["Dec", 67, 48],
                    ].map(([month, first, second]) => (
                      <div className="bar-group" key={month}>
                        <div className="bars">
                          <div
                            className="bar borrowed-bar"
                            style={{ height: `${first}%` }}
                          />

                          <div
                            className="bar returned-bar"
                            style={{ height: `${second}%` }}
                          />
                        </div>

                        <span>{month}</span>
                      </div>
                    ))}
                  </div>

                  <div className="chart-footer">
                    <span>Monthly circulation</span>
                    <strong>2026</strong>
                  </div>
                </div>

                <div className="panel collection-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="section-overline">COLLECTION</span>
                      <h3>Book availability</h3>
                    </div>

                    <button
                      className="round-link"
                      onClick={() => navigate("Books")}
                    >
                      <ArrowUpRight size={17} />
                    </button>
                  </div>

                  <div className="availability-number">
                    <strong>{availableCopies}</strong>
                    <span>available copies</span>
                  </div>

                  <div className="availability-track">
                    <span
                      style={{
                        width: `${totalCopies ? (availableCopies / totalCopies) * 100 : 0}%`,
                      }}
                    />
                  </div>

                  <div className="availability-legend">
                    <div>
                      <i className="legend-dot green-dot" />
                      <span>Available</span>
                      <strong>{availableCopies}</strong>
                    </div>

                    <div>
                      <i className="legend-dot gold-dot" />
                      <span>Borrowed</span>
                      <strong>{totalCopies - availableCopies}</strong>
                    </div>
                  </div>

                  <div className="collection-note">
                    <BookMarked size={17} />
                    <span>Your collection is ready for readers.</span>
                  </div>
                </div>
              </section>

              <section className="panel table-panel">
                <div className="panel-heading">
                  <div>
                    <span className="section-overline">RECENT TRANSACTIONS</span>
                    <h3>Latest borrowings</h3>
                  </div>

                  <button
                    className="text-action"
                    onClick={() => navigate("Borrowing")}
                  >
                    All transactions <ArrowUpRight size={15} />
                  </button>
                </div>

                <LoanTable
                  loans={loans.slice(0, 4)}
                  onReturn={returnLoan}
                />
              </section>
            </>
          )}

          {activePage === "Books" && (
            <section className="panel page-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-overline">YOUR COLLECTION</span>
                  <h3>
                    All books <span className="count-pill">{books.length}</span>
                  </h3>
                </div>

                <button
                  className="primary-button"
                  onClick={openBookModal}
                >
                  <Plus size={17} /> Add new book
                </button>
              </div>

              <div className="table-toolbar">
                <div className="search-box">
                  <Search size={17} />

                  <input
                    placeholder="Search by title, author or ISBN..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <span className="result-count">
                  {filteredBooks.length} books found
                </span>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>BOOK TITLE</th>
                      <th>ISBN</th>
                      <th>CATEGORY</th>
                      <th>IN STOCK</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBooks.map(book => (
                      <tr key={book.id}>
                        <td>
                          <div className="book-cell">
                            <div className="book-cover">
                              <BookOpen size={19} />
                            </div>

                            <div>
                              <strong>{book.title}</strong>
                              <small>{book.author}</small>
                            </div>
                          </div>
                        </td>

                        <td className="muted-cell">
                          {book.isbn || "—"}
                        </td>

                        <td>
                          <span className="category-tag">
                            {book.category}
                          </span>
                        </td>

                        <td>
                          <strong>{book.available}</strong>
                          <span className="muted-cell"> / {book.copies}</span>
                        </td>

                        <td>
                          <Status>
                            {book.available ? "Available" : "Borrowed"}
                          </Status>
                        </td>

                        <td>
                          <div className="row-actions">
                         <div className="row-actions">
  <IconButton
    title="Edit book"
    onClick={() => {
      setEditingBook(book);
      setModal("editBook");
    }}
  >
    <Pencil size={16} />
  </IconButton>

  <IconButton
    title="Remove book"
    onClick={() => deleteBook(book.id)}
  >
    <Trash2 size={16} />
  </IconButton>
</div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredBooks.length === 0 && (
                <EmptyState text="No books match your search." />
              )}
            </section>
          )}
                    {activePage === "Members" && (
            <section className="panel page-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-overline">COMMUNITY</span>
                  <h3>
                    All members <span className="count-pill">{members.length}</span>
                  </h3>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setModal("member")}
                >
                  <Plus size={17} /> Add member
                </button>
              </div>

              <div className="table-toolbar">
                <div className="search-box">
                  <Search size={17} />

                  <input
                    placeholder="Search members..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <span className="result-count">
                  {filteredMembers.length} members found
                </span>
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>MEMBER</th>
                      <th>CONTACT</th>
                      <th>TYPE</th>
                      <th>JOINED DATE</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredMembers.map(member => (
                      <tr key={member.id}>
                        <td>
                          <div className="member-cell">
                            <div className="avatar">
                              {member.name
                                .split(" ")
                                .map(n => n[0])
                                .slice(0, 2)
                                .join("")}
                            </div>

                            <strong>{member.name}</strong>
                          </div>
                        </td>

                        <td>
                          <div className="contact-cell">
                            <span>{member.email}</span>
                            <small>{member.phone}</small>
                          </div>
                        </td>

                        <td>
                          <span className="category-tag">{member.type}</span>
                        </td>

                        <td className="muted-cell">{member.joined}</td>

                        <td>
                          <Status>{member.status}</Status>
                        </td>

                        <td>
                          <div className="row-actions">
                            <IconButton
                              title="Remove member"
                              onClick={() => deleteMember(member.id)}
                            >
                              <Trash2 size={16} />
                            </IconButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredMembers.length === 0 && (
                <EmptyState text="No members match your search." />
              )}
            </section>
          )}

          {activePage === "Borrowing" && (
            <section className="panel page-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-overline">CIRCULATION DESK</span>
                  <h3>
                    Borrowing records{" "}
                    <span className="count-pill">{loans.length}</span>
                  </h3>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setModal("loan")}
                >
                  <Plus size={17} /> New borrowing
                </button>
              </div>

              <div className="mini-stats">
                <div>
                  <span>Active loans</span>
                  <strong>{activeLoans}</strong>
                </div>

                <div>
                  <span>Overdue</span>
                  <strong className="danger-text">{overdueLoans}</strong>
                </div>

                <div>
                  <span>Returned</span>
                  <strong>
                    {loans.filter(l => l.status === "Returned").length}
                  </strong>
                </div>
              </div>

              <div className="table-toolbar">
                <div className="search-box">
                  <Search size={17} />

                  <input
                    placeholder="Search borrowing records..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <span className="result-count">
                  {filteredLoans.length} records
                </span>
              </div>

              <LoanTable
                loans={filteredLoans}
                onReturn={returnLoan}
              />
            </section>
          )}

          {activePage === "Categories" && (
            <section className="panel page-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-overline">ORGANIZE YOUR LIBRARY</span>
                  <h3>Explore categories</h3>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setModal("category")}
                >
                  <Plus size={17} /> Add category
                </button>
              </div>

              <div className="category-grid">
                {categories.map((category, index) => {
                  const categoryBooks = books.filter(
                    book => book.category === category.name
                  );

                  return (
                    <button
                      type="button"
                      className="category-card category-card-button"
                      key={category.name}
                      onClick={() => openCategoryCollection(category.name)}
                    >
                      <div className="category-card-top">
                        <div
                          className="category-icon"
                          style={{
                            background: `${category.color}20`,
                            color: category.color,
                          }}
                        >
                          <BookOpen size={23} />
                        </div>

                        <span>0{index + 1}</span>
                      </div>

                      <h3>{category.name}</h3>

                      <p>
                        {categoryBooks.length} books in this collection
                      </p>

                      <div className="category-card-bottom">
                        <span>VIEW COLLECTION</span>
                        <ArrowUpRight size={17} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
                    {activePage === "Reports" && (
            <>
              <section className="stats-grid report-stats">
                <StatCard
                  icon={<BookCopy />}
                  label="Total Collection"
                  value={totalCopies}
                  note="Total physical copies"
                  tone="green"
                />

                <StatCard
                  icon={<ArrowLeftRight />}
                  label="Circulation"
                  value={loans.length}
                  note="Recorded transactions"
                  tone="gold"
                />

                <StatCard
                  icon={<Users />}
                  label="Members"
                  value={members.length}
                  note="Registered users"
                  tone="sage"
                />

                <StatCard
                  icon={<Clock3 />}
                  label="Overdue"
                  value={overdueLoans}
                  note="Pending returns"
                  tone="rose"
                />
              </section>

              <div className="dashboard-grid">
                <div className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="section-overline">COLLECTION INSIGHTS</span>
                      <h3>Books by category</h3>
                    </div>
                  </div>

                  <div className="report-bars">
                  {categories.map(cat => {
  const count = books.filter(
    book => book.category === cat.name
  ).length;

  const maxCount = Math.max(
    ...categories.map(category =>
      books.filter(book => book.category === category.name).length
    ),
    1
  );

  return (
    <div className="report-bar-row" key={cat.id}>
      <span>{cat.name}</span>

      <div className="report-bar-track">
        <i
          style={{
            width: `${(count / maxCount) * 100}%`,
            background: "#537b68",
          }}
        />
      </div>

      <strong>{count}</strong>
    </div>
  );
})}
                  </div>
                </div>

                <div className="panel collection-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="section-overline">MEMBERSHIP</span>
                      <h3>Member overview</h3>
                    </div>
                  </div>

                  <div className="report-highlight">
                    <Users size={25} />
                    <strong>{members.length}</strong>
                    <span>Total registered members</span>
                  </div>

                  <div className="availability-legend">
                    <div>
                      <i className="legend-dot green-dot" />
                      <span>Students</span>
                      <strong>
                        {members.filter(m => m.type === "Student").length}
                      </strong>
                    </div>

                    <div>
                      <i className="legend-dot gold-dot" />
                      <span>Faculty</span>
                      <strong>
                        {members.filter(m => m.type === "Faculty").length}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="report-footnote">
                <ShieldCheck size={17} />
                Reports are calculated from the current library records.
              </div>
            </>
          )}

          {activePage === "Settings" && (
            <section className="panel settings-panel">
              <div>
                <span className="section-overline">PERSONALIZE YOUR SPACE</span>
                <h3>Workspace settings</h3>
                <p className="settings-intro">
                  Manage your Leaf Library experience.
                </p>
              </div>

              <div className="setting-row">
                <div className="setting-icon">
                  <Moon size={20} />
                </div>

                <div className="setting-copy">
                  <strong>Appearance</strong>
                  <span>Switch between light and dark themes</span>
                </div>

                <button
                  className={`toggle ${darkMode ? "toggle-on" : ""}`}
                  aria-label="Toggle dark mode"
                  aria-pressed={darkMode}
                  onClick={() => setDarkMode(!darkMode)}
                >
                  <i />
                </button>
              </div>

              <button
                className="setting-row setting-row-button"
                onClick={() => setModal("notifications")}
              >
                <div className="setting-icon">
                  <Bell size={20} />
                </div>

                <div className="setting-copy">
                  <strong>Notifications</strong>
                  <span>Choose which library alerts you receive</span>
                </div>

                <span className="setting-summary">
                  {Object.values(notifications).filter(Boolean).length} enabled
                </span>

                <ChevronRight size={18} className="setting-arrow" />
              </button>

              <button
                className="setting-row setting-row-button"
                onClick={() => {
                  setProfileForm(adminProfile);
                  setModal("account");
                }}
              >
                <div className="setting-icon">
                  <UserRound size={20} />
                </div>

                <div className="setting-copy">
                  <strong>Administrator account</strong>
                  <span>
                    {adminProfile.name} · {adminProfile.email}
                  </span>
                </div>

                <ChevronRight size={18} className="setting-arrow" />
              </button>

              <button
                className="setting-row setting-row-button"
                onClick={() => setModal("security")}
              >
                <div className="setting-icon">
                  <ShieldCheck size={20} />
                </div>

                <div className="setting-copy">
                  <strong>Account security</strong>
                  <span>Update your administrator password</span>
                </div>

                <ChevronRight size={18} className="setting-arrow" />
              </button>

              <button
                className="setting-row setting-row-button"
                onClick={() => setModal("help")}
              >
                <div className="setting-icon">
                  <HelpCircle size={20} />
                </div>

                <div className="setting-copy">
                  <strong>Help & support</strong>
                  <span>Guidance for using Leaf Library</span>
                </div>

                <ChevronRight size={18} className="setting-arrow" />
              </button>

              <div className="settings-version">
                LEAF LIBRARY <span>VERSION 1.0.0</span>
              </div>
            </section>
          )}

          <footer className="page-footer">
            <span>© 2026 Leaf Library Management System</span>

            <span>
              MADE FOR THE LOVE OF LEARNING{" "}
              <span className="footer-star">✦</span>
            </span>
          </footer>
        </div>
      </main>
            {modal === "book" && (
        <Modal title="Add a new book" onClose={() => setModal(null)}>
          <form onSubmit={addBook}>
            <Field
              label="Book title"
              value={bookForm.title}
              onChange={v => setBookForm({ ...bookForm, title: v })}
              placeholder="Enter book title"
            />

            <Field
              label="Author"
              value={bookForm.author}
              onChange={v => setBookForm({ ...bookForm, author: v })}
              placeholder="Enter author name"
            />
<Field
  label="Category"
  value={bookForm.categoryId}
  onChange={v => setBookForm({ ...bookForm, categoryId: v })}
  options={categories.map(c => ({
    label: c.name,
    value: String(c.id)
  }))}
/>

            <Field
              label="ISBN"
              value={bookForm.isbn}
              onChange={v => setBookForm({ ...bookForm, isbn: v })}
              placeholder="Enter ISBN"
            />

            <Field
              label="Number of copies"
              type="number"
              value={bookForm.copies}
              onChange={v => setBookForm({ ...bookForm, copies: v })}
            />

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button className="primary-button">
                <Plus size={16} /> Add book
              </button>
            </div>
          </form>
        </Modal>
      )}

{modal === "editBook" && editingBook && (
  <Modal
    title="Edit book"
    onClose={() => {
      setModal(null);
      setEditingBook(null);
    }}
  >
    <form
      onSubmit={e => {
        e.preventDefault();
        updateBook(editingBook.id, editingBook);
      }}
    >
      <Field
        label="Book title"
        value={editingBook.title}
        onChange={v =>
          setEditingBook({ ...editingBook, title: v })
        }
        placeholder="Enter book title"
      />

      <Field
        label="Author"
        value={editingBook.author}
        onChange={v =>
          setEditingBook({ ...editingBook, author: v })
        }
        placeholder="Enter author name"
      />

      <Field
        label="Category"
        value={
          editingBook.categoryId ||
          String(categories.find(c => c.name === editingBook.category)?.id || "")
        }
        onChange={v =>
          setEditingBook({ ...editingBook, categoryId: v })
        }
        options={categories.map(c => ({
          label: c.name,
          value: String(c.id)
        }))}
      />

      <Field
        label="ISBN"
        value={editingBook.isbn || ""}
        onChange={v =>
          setEditingBook({ ...editingBook, isbn: v })
        }
        placeholder="Enter ISBN"
      />

      <Field
        label="Total copies"
        type="number"
        value={String(editingBook.copies)}
        onChange={v =>
          setEditingBook({ ...editingBook, copies: v })
        }
      />

      <div className="modal-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            setModal(null);
            setEditingBook(null);
          }}
        >
          Cancel
        </button>

        <button className="primary-button">
          Save changes
        </button>
      </div>
    </form>
  </Modal>
)}

      {modal === "member" && (
        <Modal title="Add a new member" onClose={() => setModal(null)}>
          <form onSubmit={addMember}>
            <Field
              label="Full name"
              value={memberForm.name}
              onChange={v => setMemberForm({ ...memberForm, name: v })}
              placeholder="Enter full name"
            />

            <Field
              label="Email address"
              type="email"
              value={memberForm.email}
              onChange={v => setMemberForm({ ...memberForm, email: v })}
              placeholder="name@email.com"
            />

            <Field
              label="Phone number"
              value={memberForm.phone}
              onChange={v => setMemberForm({ ...memberForm, phone: v })}
              placeholder="+966 ..."
            />

            <Field
              label="Member type"
              value={memberForm.type}
              onChange={v => setMemberForm({ ...memberForm, type: v })}
              options={["Student", "Staff"]}
            />

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button className="primary-button">
                <Plus size={16} /> Add member
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "loan" && (
        <Modal
          title="Create a borrowing record"
          onClose={() => setModal(null)}
        >
          <form onSubmit={addLoan}>
          <Field
  label="Select a book"
  value={loanForm.book}
  onChange={v => setLoanForm({ ...loanForm, book: v })}
  options={[
    { value: "", label: "Select a book" },
    ...books
      .filter(b => Number(b.available) > 0)
      .map(b => ({
        value: String(b.id),
        label: b.title,
      })),
  ]}
/>
            

<Field
  label="Select a member"
  value={loanForm.member}
  onChange={v => setLoanForm({ ...loanForm, member: v })}
  options={[
    { value: "", label: "Select a member" },
    ...members
      .filter(m => m.status === "Active")
      .map(m => ({
        value: `${m.type}:${m.id}`,
        label: `${m.name} (${m.type})`,
      })),
  ]}
/>


            <Field
              label="Due date"
              type="date"
              value={loanForm.due}
              onChange={v => setLoanForm({ ...loanForm, due: v })}
            />

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button className="primary-button">
                <ArrowLeftRight size={16} /> Confirm borrowing
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "category" && (
        <Modal title="Add a category" onClose={() => setModal(null)}>
          <form onSubmit={addCategory}>
            <Field
              label="Category name"
              value={categoryForm}
              onChange={setCategoryForm}
              placeholder="e.g. History"
            />

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button className="primary-button">
                <Plus size={16} /> Add category
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "collection" && (
        <Modal
          title={`${selectedCategory} collection`}
          onClose={() => setModal(null)}
        >
          <p className="modal-description">
            Books currently assigned to this category.
          </p>

          <div className="collection-list">
            {books.filter(book => book.category === selectedCategory).length > 0
              ? books
                  .filter(book => book.category === selectedCategory)
                  .map(book => (
                    <div className="collection-book" key={book.id}>
                      <div className="book-cover">
                        <BookOpen size={18} />
                      </div>

                      <div className="collection-book-info">
                        <strong>{book.title}</strong>
                        <span>{book.author}</span>
                      </div>

                      <span className="collection-stock">
                        {book.available}/{book.copies} available
                      </span>
                    </div>
                  ))
              : <EmptyState text="There are no books in this category yet." />}
          </div>

          <div className="modal-actions">
            <button
              className="secondary-button"
              onClick={() => setModal(null)}
            >
              Close
            </button>

            <button
              className="primary-button"
              onClick={() => {
                setModal(null);
                setActivePage("Books");
                setSearch(selectedCategory);
              }}
            >
              View in books
            </button>
          </div>
        </Modal>
      )}

      {modal === "notifications" && (
        <Modal
          title="Notification preferences"
          onClose={() => setModal(null)}
        >
          <p className="modal-description">
            Choose the updates you want to see in your library workspace.
          </p>

          <div className="preference-list">
            {[
              [
                "overdue",
                "Overdue reminders",
                "Alert me when borrowed books pass their due date.",
              ],
              [
                "borrowing",
                "New borrowings",
                "Notify me when a new borrowing is recorded.",
              ],
              [
                "returns",
                "Book returns",
                "Notify me when a borrowed book is returned.",
              ],
              [
                "lowAvailability",
                "Low availability",
                "Highlight books with no available copies.",
              ],
            ].map(([key, label, description]) => (
              <label className="preference-row" key={key}>
                <span>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </span>

                <input
                  type="checkbox"
                  checked={notifications[key]}
                  onChange={e =>
                    setNotifications(current => ({
                      ...current,
                      [key]: e.target.checked,
                    }))
                  }
                />
              </label>
            ))}
          </div>

          <div className="modal-actions">
            <button
              className="primary-button"
              onClick={() => {
                setModal(null);
                showNotice("Notification preferences updated");
              }}
            >
              Save preferences
            </button>
          </div>
        </Modal>
      )}

      {modal === "account" && (
        <Modal
          title="Administrator account"
          onClose={() => setModal(null)}
        >
          <form onSubmit={saveAdminProfile}>
            <Field
              label="Administrator name"
              value={profileForm.name}
              onChange={v =>
                setProfileForm(current => ({ ...current, name: v }))
              }
              placeholder="Enter administrator name"
            />

            <Field
              label="Email address"
              type="email"
              value={profileForm.email}
              onChange={v =>
                setProfileForm(current => ({ ...current, email: v }))
              }
              placeholder="admin@example.com"
            />

            <p className="modal-note">
              These profile changes are currently stored in this page only.
              Connect the PHP backend to save them permanently.
            </p>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button className="primary-button">
                Save profile
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "security" && (
        <Modal
          title="Change administrator password"
          onClose={() => setModal(null)}
        >
          <form onSubmit={changeAdminPassword}>
            <Field
              label="Current password"
              type="password"
              value={passwordForm.current}
              onChange={v =>
                setPasswordForm(current => ({ ...current, current: v }))
              }
              placeholder="Enter current password"
            />

            <Field
              label="New password"
              type="password"
              value={passwordForm.next}
              onChange={v =>
                setPasswordForm(current => ({ ...current, next: v }))
              }
              placeholder="Enter new password"
            />

            <Field
              label="Confirm new password"
              type="password"
              value={passwordForm.confirm}
              onChange={v =>
                setPasswordForm(current => ({ ...current, confirm: v }))
              }
              placeholder="Re-enter new password"
            />

            {passwordForm.confirm &&
              passwordForm.next !== passwordForm.confirm && (
                <p className="field-error">Passwords do not match.</p>
              )}

            <p className="modal-note">
              The interface is ready, but password changes require connection
              to your PHP authentication endpoint.
            </p>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>

              <button className="primary-button">
                Submit
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "help" && (
        <Modal title="Help & support" onClose={() => setModal(null)}>
          <div className="help-content">
            <div>
              <BookOpen size={20} />
              <span>
                <strong>Managing books</strong>
                <small>
                  Add, search, organize, and review the availability of books.
                </small>
              </span>
            </div>

            <div>
              <Users size={20} />
              <span>
                <strong>Managing members</strong>
                <small>
                  Register members and review their membership details.
                </small>
              </span>
            </div>

            <div>
              <ArrowLeftRight size={20} />
              <span>
                <strong>Borrowing & returns</strong>
                <small>
                  Create borrowing records and mark books as returned.
                </small>
              </span>
            </div>

            <div>
              <ChartNoAxesCombined size={20} />
              <span>
                <strong>Reports</strong>
                <small>
                  Review collection, circulation, and membership summaries.
                </small>
              </span>
            </div>
          </div>

          <p className="modal-note">
            Leaf Library · Version 1.0.0
          </p>

          <div className="modal-actions">
            <button
              className="primary-button"
              onClick={() => setModal(null)}
            >
              Got it
            </button>
          </div>
        </Modal>
      )}

      {notice && (
        <div className="toast">
          <CircleCheck size={18} />
          {notice}
        </div>
      )}
    </div>
  );


function StatCard({ icon, label, value, note, trend, tone }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div className={`stat-icon ${tone}`}>{icon}</div>
        {trend && <span className={`stat-trend ${tone}`}>{trend}</span>}
      </div>

      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="empty-state">
      <BookOpen size={30} />
      <p>{text}</p>
    </div>
  );
}

function LoanTable({ loans, onReturn }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>BOOK</th>
            <th>MEMBER</th>
            <th>DATE BORROWED</th>
            <th>DUE DATE</th>
            <th>STATUS</th>
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          {loans.map(loan => (
            <tr key={loan.id}>
              <td>
                <div className="book-cell">
                  <div className="book-cover small-cover">
                    <BookOpen size={17} />
                  </div>

                  <strong>{loan.book}</strong>
                </div>
              </td>

              <td>
                <div className="member-cell">
                  <div className="avatar small-avatar">
                    {loan.member
                      .split(" ")
                      .map(n => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>

                  <span>{loan.member}</span>
                </div>
              </td>

              <td className="muted-cell">{loan.borrowed}</td>
              <td className="muted-cell">{loan.due}</td>

              <td>
                <Status>{loan.status}</Status>
              </td>

              <td>
                {loan.status !== "Returned" ? (
                  <button
                    className="return-button"
                    onClick={() => onReturn(loan)}
                  >
                    <RotateCcw size={14} /> Return
                  </button>
                ) : (
                  <span className="returned-label">
                    <Check size={14} /> Done
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {loans.length === 0 && (
        <EmptyState text="No borrowing records found." />
      )}
    </div>
  );
}

}export default App; 
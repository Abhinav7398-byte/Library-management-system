const bookForm = document.getElementById("bookForm");
const bookList = document.getElementById("bookList");
const searchInput = document.getElementById("search");
const emptyMessage = document.getElementById("emptyMessage");

let books = JSON.parse(localStorage.getItem("libraryBooks")) || [];
let editingId = null;
let currentFilter = "all";

function saveBooks() {
    localStorage.setItem("libraryBooks", JSON.stringify(books));
}

function updateStats() {
    document.getElementById("totalBooks").textContent = books.length;

    document.getElementById("availableBooks").textContent =
        books.filter(book => book.status === "available").length;

    document.getElementById("issuedBooks").textContent =
        books.filter(book => book.status === "issued").length;
}

function renderBooks() {
    bookList.innerHTML = "";

    const search = searchInput.value.toLowerCase().trim();

    const filteredBooks = books.filter(book => {
        const matchesSearch =
            book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search) ||
            book.isbn.toLowerCase().includes(search);

        const matchesFilter =
            currentFilter === "all" ||
            book.status === currentFilter;

        return matchesSearch && matchesFilter;
    });

    emptyMessage.style.display =
        filteredBooks.length === 0 ? "block" : "none";

    filteredBooks.forEach(book => {
        const row = document.createElement("tr");

        const values = [
            book.title,
            book.author,
            book.isbn,
            book.category
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        statusCell.textContent =
            book.status === "available" ? "Available" : "Issued";

        statusCell.className =
            book.status === "available"
                ? "status-available"
                : "status-issued";

        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        const issueButton = document.createElement("button");
        issueButton.textContent =
            book.status === "available" ? "Issue" : "Return";

        issueButton.className = "action-btn issue-btn";

        issueButton.addEventListener("click", () => {
            book.status =
                book.status === "available" ? "issued" : "available";

            saveBooks();
            renderBooks();
        });

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "action-btn edit-btn";

        editButton.addEventListener("click", () => {
            document.getElementById("title").value = book.title;
            document.getElementById("author").value = book.author;
            document.getElementById("isbn").value = book.isbn;
            document.getElementById("category").value = book.category;

            editingId = book.id;
            document.getElementById("submitButton").textContent = "Update Book";
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "action-btn delete-btn";

        deleteButton.addEventListener("click", () => {
            if (!confirm("Are you sure you want to delete this book?")) {
                return;
            }

            books = books.filter(item => item.id !== book.id);

            if (editingId === book.id) {
                resetForm();
            }

            saveBooks();
            renderBooks();
        });

        actionCell.append(issueButton, editButton, deleteButton);
        row.appendChild(actionCell);

        bookList.appendChild(row);
    });

    updateStats();
}

function resetForm() {
    bookForm.reset();
    editingId = null;
    document.getElementById("submitButton").textContent = "Add Book";
}

bookForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const isbn = document.getElementById("isbn").value.trim();
    const category = document.getElementById("category").value.trim();

    if (!title || !author || !isbn || !category) return;

    const duplicate = books.some(book =>
        book.isbn.toLowerCase() === isbn.toLowerCase() &&
        book.id !== editingId
    );

    if (duplicate) {
        alert("A book with this ISBN already exists.");
        return;
    }

    if (editingId !== null) {
        const book = books.find(item => item.id === editingId);

        if (book) {
            book.title = title;
            book.author = author;
            book.isbn = isbn;
            book.category = category;
        }
    } else {
        books.push({
            id: Date.now(),
            title,
            author,
            isbn,
            category,
            status: "available"
        });
    }

    resetForm();
    saveBooks();
    renderBooks();
});

searchInput.addEventListener("input", renderBooks);

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        renderBooks();
    });
});

renderBooks();
document.addEventListener("DOMContentLoaded", () => {
    const books = [];
    const RENDER_EVENT = "render-book";
    const STORAGE_KEY = "BOOKSHELF_APPS";

    const bookForm = document.getElementById("bookForm");
    const searchForm = document.getElementById("searchBook");

    function isStorageExist() {
        return typeof Storage !== "undefined";
    }

    function generateId() {
        return +new Date();
    }

    function generateBookObject(id, title, author, year, isComplete) {
        return {
            id,
            title,
            author,
            year: Number(year), // ✅ memastikan year bertipe number
            isComplete,
        };
    }

    function saveData() {
        if (isStorageExist()) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
        }
    }

    function loadDataFromStorage() {
        const serializedData = localStorage.getItem(STORAGE_KEY);
        if (serializedData) {
            const data = JSON.parse(serializedData);
            for (const book of data) {
                books.push(book);
            }
        }
        document.dispatchEvent(new Event(RENDER_EVENT));
    }

    function findBook(bookId) {
        return books.find((book) => book.id === bookId);
    }

    function findBookIndex(bookId) {
        return books.findIndex((book) => book.id === bookId);
    }

    function makeBookElement(book) {
        const bookContainer = document.createElement("div");
        bookContainer.setAttribute("data-bookid", book.id);
        bookContainer.setAttribute("data-testid", "bookItem");

        const title = document.createElement("h3");
        title.innerText = book.title;
        title.setAttribute("data-testid", "bookItemTitle");

        const author = document.createElement("p");
        author.innerText = `Penulis: ${book.author}`;
        author.setAttribute("data-testid", "bookItemAuthor");

        const year = document.createElement("p");
        year.innerText = `Tahun: ${book.year}`;
        year.setAttribute("data-testid", "bookItemYear");

        const buttonContainer = document.createElement("div");

        const toggleButton = document.createElement("button");
        toggleButton.innerText = book.isComplete ? "Belum selesai dibaca" : "Selesai dibaca";
        toggleButton.setAttribute("data-testid", "bookItemIsCompleteButton");
        toggleButton.addEventListener("click", () => {
            book.isComplete = !book.isComplete;
            document.dispatchEvent(new Event(RENDER_EVENT));
            saveData();
        });

        const deleteButton = document.createElement("button");
        deleteButton.innerText = "Hapus Buku";
        deleteButton.setAttribute("data-testid", "bookItemDeleteButton");
        deleteButton.addEventListener("click", () => {
            const index = findBookIndex(book.id);
            if (index !== -1) {
                books.splice(index, 1);
                document.dispatchEvent(new Event(RENDER_EVENT));
                saveData();
            }
        });

        const editButton = document.createElement("button");
        editButton.innerText = "Edit Buku";
        editButton.setAttribute("data-testid", "bookItemEditButton");
        editButton.addEventListener("click", () => {
            const newTitle = prompt("Judul baru:", book.title);
            const newAuthor = prompt("Penulis baru:", book.author);
            const newYear = prompt("Tahun baru:", book.year);
            if (newTitle && newAuthor && newYear) {
                book.title = newTitle;
                book.author = newAuthor;
                book.year = Number(newYear); // ✅ pastikan tetap number
                document.dispatchEvent(new Event(RENDER_EVENT));
                saveData();
            }
        });

        buttonContainer.append(toggleButton, deleteButton, editButton);
        bookContainer.append(title, author, year, buttonContainer);

        return bookContainer;
    }

    document.addEventListener(RENDER_EVENT, () => {
        const incompleteList = document.getElementById("incompleteBookList");
        const completeList = document.getElementById("completeBookList");

        incompleteList.innerHTML = "";
        completeList.innerHTML = "";

        for (const book of books) {
            const bookElement = makeBookElement(book);
            if (book.isComplete) {
                completeList.append(bookElement);
            } else {
                incompleteList.append(bookElement);
            }
        }
    });

    bookForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("bookFormTitle").value;
        const author = document.getElementById("bookFormAuthor").value;
        const year = document.getElementById("bookFormYear").value;
        const isComplete = document.getElementById("bookFormIsComplete").checked;

        const id = generateId();
        const bookObject = generateBookObject(id, title, author, year, isComplete);
        books.push(bookObject);

        document.dispatchEvent(new Event(RENDER_EVENT));
        saveData();
        bookForm.reset();
    });

    searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const query = document.getElementById("searchBookTitle").value.toLowerCase();
        const allBooks = document.querySelectorAll("[data-testid='bookItem']");
        allBooks.forEach((book) => {
            const title = book.querySelector("[data-testid='bookItemTitle']").innerText.toLowerCase();
            book.style.display = title.includes(query) ? "block" : "none";
        });
    });

    if (isStorageExist()) {
        loadDataFromStorage();
    }
});
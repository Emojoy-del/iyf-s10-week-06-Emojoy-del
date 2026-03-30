const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");
const container = document.getElementById("users-container");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const cityFilter = document.getElementById("city-filter");
const singleUserPre = document.getElementById("single-user");
const userPostsPre = document.getElementById("user-posts");
const postForm = document.getElementById("post-form");
const postResult = document.getElementById("post-result");

let allUsers = [];

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
}

async function loadUsers() {
    try {
        showLoading();
        hideError();

        allUsers = await fetchJson("https://jsonplaceholder.typicode.com/users");
        populateCityFilter(allUsers);
        displayUsers(allUsers);
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

function populateCityFilter(users) {
    const cities = [...new Set(users.map(user => user.address.city))].sort();
    cityFilter.innerHTML = "<option value=\"all\">All cities</option>" +
        cities.map(city => `<option value="${city}">${city}</option>`).join("");
}

function displayUsers(users) {
    if (!users.length) {
        container.innerHTML = "<p>No users found.</p>";
        return;
    }

    container.innerHTML = users.map(user => `
        <div class="user-card">
            <h3>${user.name}</h3>
            <p>📧 ${user.email}</p>
            <p>🏢 ${user.company.name}</p>
            <p>📍 ${user.address.city}</p>
        </div>
    `).join("");
}

function showLoading() {
    loading.classList.remove("hidden");
    errorDiv.classList.add("hidden");
    container.innerHTML = "";
}

function hideLoading() {
    loading.classList.add("hidden");
}

function showError(message) {
    errorDiv.textContent = `Error: ${message}`;
    errorDiv.classList.remove("hidden");
}

function applyFilters() {
    const search = searchInput.value.toLowerCase();
    const city = cityFilter.value;
    const sortOrder = sortSelect.value;

    let filtered = allUsers.filter(user => {
        const matchName = user.name.toLowerCase().includes(search);
        const matchEmail = user.email.toLowerCase().includes(search);
        const matchCity = city === "all" || user.address.city === city;
        return (matchName || matchEmail) && matchCity;
    });

    filtered.sort((a, b) => {
        if (sortOrder === "za") {
            return b.name.localeCompare(a.name);
        }
        return a.name.localeCompare(b.name);
    });

    displayUsers(filtered);
}

async function loadExampleData() {
    try {
        const user = await fetchJson("https://jsonplaceholder.typicode.com/users/1");
        singleUserPre.textContent = JSON.stringify(user, null, 2);
    } catch (error) {
        singleUserPre.textContent = `Failed to load user: ${error.message}`;
    }

    try {
        const posts = await fetchJson("https://jsonplaceholder.typicode.com/users/1/posts");
        userPostsPre.textContent = JSON.stringify(posts, null, 2);
    } catch (error) {
        userPostsPre.textContent = `Failed to load posts: ${error.message}`;
    }
}

async function createPost(title, body, userId) {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ title, body, userId })
    });

    if (!response.ok) {
        throw new Error("Failed to create post");
    }

    return response.json();
}

postForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = document.getElementById("post-title").value.trim();
    const body = document.getElementById("post-body").value.trim();
    const userId = Number(document.getElementById("post-user").value);

    if (!title || !body || !userId) {
        postResult.textContent = "Please fill in all post fields.";
        postResult.classList.remove("hidden");
        return;
    }

    postResult.classList.add("hidden");

    try {
        const result = await createPost(title, body, userId);
        postResult.textContent = `Post created: ${JSON.stringify(result, null, 2)}`;
        postResult.classList.remove("hidden");
    } catch (error) {
        postResult.textContent = `Error: ${error.message}`;
        postResult.classList.remove("hidden");
    }
});

searchInput.addEventListener("input", applyFilters);
sortSelect.addEventListener("change", applyFilters);
cityFilter.addEventListener("change", applyFilters);

loadExampleData();
loadUsers();

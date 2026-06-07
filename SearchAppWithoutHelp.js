const searchBtn = document.querySelector("#search-btn");
const input = document.querySelector("#input");
const upFilterBtn = document.querySelector("#up-filter-btn");
const downFilterBtn = document.querySelector("#down-filter-btn");
const showFavoriteBtn = document.querySelector("#showFavorite-filter-btn");
const clearBtn = document.querySelector("#clear-btn");
const list = document.querySelector("#result");
const counter = document.querySelector("#counter");
counter.textContent = "Do a search";
let cards = [];
let originalCards = [];
let favoriteCards = [];


const saved = localStorage.getItem("favoriteCards");
if (saved) {
    favoriteCards = JSON.parse(saved);
};

searchBtn.addEventListener("click", async () => {
    list.textContent = "Loading...";
    try {
        const query = input.value.trim();
        if (!query) return;

        const url = `https://api.tvmaze.com/search/shows?q=${query}`;
        const response = await fetch(url);
        const data = await response.json();
        const transformedCards = [];
        for (let item of data) {
            const card = {
                id: item.show.id,
                rating: item.show.rating.average,
                title: item.show.name,
                favorite: false,
                img: item.show.image?.medium,
            };

            if (card.rating === null) {
                card.rating = 0;
            }
            transformedCards.push(card);
        };
        originalCards = [...transformedCards];
        cards = [...originalCards];
        renderCards(cards);
        input.value = "";
    } catch(error) {
        console.log(error);
        list.textContent = "Something is wrong";
    }
});

input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

function createCards(card) {
    if (favoriteCards.some(f => f.id === card.id)) {
        card.favorite = true;
    }
    const li = document.createElement("li");
    const title = document.createElement("h3");
    const cardButtons = document.createElement("div");
    const favoriteBtn = document.createElement("button");
    const deleteBtn = document.createElement("button");
    const rating = document.createElement("h3");
    const img = document.createElement("img");

    title.textContent = card.title;
    favoriteBtn.textContent = "❤️";
    deleteBtn.textContent = "❌";
    rating.textContent = "⭐ " + card.rating;
    img.src = card.img || "https://img.icons8.com/ios/100/image--v1.png";
    li.dataset.id = card.id;
    
    if (card.favorite) {
        li.classList.add("favorite");
    }
    deleteBtn.classList.add("delete-btn");
    favoriteBtn.classList.add("favorite-btn");
    cardButtons.classList.add("card-buttons");

    li.appendChild(title);
    li.appendChild(rating);
    li.appendChild(img);
    cardButtons.appendChild(deleteBtn);
    cardButtons.appendChild(favoriteBtn);
    li.appendChild(cardButtons);
    list.appendChild(li);
};

function renderCards(cards) {
    list.textContent = "";
    for (let card of cards) {
        createCards(card);
    };
    updateCounter();
};

list.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    const id = Number(li.dataset.id);
    const card = cards.find(c => c.id === id);
    if (e.target.matches(".delete-btn")) {
        cards = cards.filter(c => c.id !== id);
        if (card.favorite) {
            favoriteCards = favoriteCards.filter(f => f.id !== id);
        }
        renderCards(cards);
        saveFavoriteCards();
        return;
    };
    if (e.target.matches(".favorite-btn")) {
        card.favorite = !card.favorite;
        li.classList.toggle("favorite");
        if (card.favorite) {
            favoriteCards.push(card);
        }
        else {
            favoriteCards = favoriteCards.filter(f => f.id !== id);
        }
        saveFavoriteCards();
        return;
    };
});

function saveFavoriteCards() {
    localStorage.setItem("favoriteCards", JSON.stringify(favoriteCards));
};

function updateCounter() {
    if (list.children.length === 0) {
        counter.textContent = "No results found";
    }
    else {
        counter.textContent = "Results found: " + list.children.length;
    }
}

upFilterBtn.addEventListener("click", () => {
    cards = [...cards].sort((a, b) => b.rating - a.rating);
    renderCards(cards);
});

downFilterBtn.addEventListener("click", () => {
    cards = [...cards].sort((a, b) => a.rating - b.rating);
    renderCards(cards);
});

showFavoriteBtn.addEventListener("click", () => {
    cards = [...favoriteCards];
    renderCards(cards);
});

clearBtn.addEventListener("click", () => {
    cards = [...originalCards];
    renderCards(cards);
});


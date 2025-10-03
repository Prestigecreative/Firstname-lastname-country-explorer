const apiURL = 'https://restcountries.com/v3.1/all?fields=name,flags,region,population';

const countriesListEl = document.getElementById('countries-list');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const searchInput = document.getElementById('search');
const regionFilter = document.getElementById('region-filter');
const modal = document.getElementById('modal');
const modalFlag = document.getElementById('modal-flag');
const modalName = document.getElementById('modal-name');
const modalOfficialName = document.getElementById('modal-official-name');
const modalPopulation = document.getElementById('modal-population');
const modalRegion = document.getElementById('modal-region');
const modalClose = document.getElementById('modal-close');

let countries = [];
let filteredCountries = [];

let currentPage = 1;
const itemsPerPage = 20;

function showLoading() {
    loadingEl.style.display = 'block';
    errorEl.style.display = 'none';
    countriesListEl.style.display = 'none';
    document.getElementById('pagination').style.display = 'none';
}

function showError() {
    loadingEl.style.display = 'none';
    errorEl.style.display = 'block';
    countriesListEl.style.display = 'none';
    document.getElementById('pagination').style.display = 'none';
}

function showCountries() {
    loadingEl.style.display = 'none';
    errorEl.style.display = 'none';
    countriesListEl.style.display = 'grid';
    document.getElementById('pagination').style.display = 'flex';
}

function fetchCountries() {
    showLoading();
    fetch(apiURL)
        .then(res => {
            if (!res.ok) throw new Error('Network response was not ok');
            return res.json();
        })
        .then(data => {
            countries = data;
            filteredCountries = countries;
            currentPage = 1;
            renderCountries();
            showCountries();
            updatePaginationButtons();
        })
        .catch(() => {
            showError();
        });
}

function renderCountries() {
    countriesListEl.innerHTML = '';
    if (filteredCountries.length === 0) {
        countriesListEl.innerHTML = '<p>No countries found.</p>';
        return;
    }
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const countriesToShow = filteredCountries.slice(startIndex, endIndex);

    countriesToShow.forEach(country => {
        const card = document.createElement('div');
        card.className = 'country-card';
        card.innerHTML = `
            <img class="country-flag" src="${country.flags.svg}" alt="Flag of ${country.name.common}" data-country='${JSON.stringify(country)}'>
            <div class="country-info">
                <h3>${country.name.common}</h3>
                <p><strong>Region:</strong> ${country.region}</p>
                <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
            </div>
        `;
        const flagImg = card.querySelector('.country-flag');
        flagImg.addEventListener('click', () => {
            showCountryDetails(country);
        });
        countriesListEl.appendChild(card);
    });
}

function showCountryDetails(country) {
    modalFlag.src = country.flags.svg;
    modalFlag.alt = `Flag of ${country.name.common}`;
    modalName.textContent = country.name.common;
    modalOfficialName.textContent = country.name.official;
    modalPopulation.textContent = country.population.toLocaleString();
    modalRegion.textContent = country.region;
    modal.style.display = 'flex';
}

function closeModal() {
    modal.style.display = 'none';
}

function filterCountries() {
    const searchTerm = searchInput.value.toLowerCase();
    const region = regionFilter.value;
    filteredCountries = countries.filter(country => {
        const matchesSearch = country.name.common.toLowerCase().includes(searchTerm);
        const matchesRegion = !region || country.region === region;
        return matchesSearch && matchesRegion;
    });
    currentPage = 1;
    renderCountries();
    updatePaginationButtons();
}

function updatePaginationButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage >= Math.ceil(filteredCountries.length / itemsPerPage);
}

document.getElementById('prev-btn').addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        renderCountries();
        updatePaginationButtons();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});

document.getElementById('next-btn').addEventListener('click', () => {
    if (currentPage < Math.ceil(filteredCountries.length / itemsPerPage)) {
        currentPage++;
        renderCountries();
        updatePaginationButtons();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});

// Event listeners
searchInput.addEventListener('input', filterCountries);
regionFilter.addEventListener('change', filterCountries);
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// Initialize
fetchCountries();




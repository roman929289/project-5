// Элементы DOM
const searchInput = document.getElementById('search-input');
const autocompleteList = document.getElementById('autocomplete-list');
const repositoriesList = document.getElementById('repositories-list');

let addedRepositories = [];

function debounce(func, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
}

const handleInput = debounce(async function () {
  const query = searchInput.value.trim();

  if (!query) {
    autocompleteList.innerHTML = '';
    autocompleteList.style.display = 'none';
    return;
  }

  try {
    const response = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=5`);
    
    if (!response.ok) {
      throw new Error('Ошибка при запросе к GitHub API');
    }

    const data = await response.json();
    const repos = data.items || [];

    autocompleteList.innerHTML = '';
    
    if (repos.length === 0) {
      autocompleteList.style.display = 'none';
      return;
    }

    repos.forEach(repo => {
      const item = document.createElement('div');
      item.className = 'autocomplete-item';
      item.textContent = repo.full_name;
      item.dataset.repo = JSON.stringify({
        id: repo.id,
        name: repo.name,
        owner: repo.owner.login,
        stars: repo.stargazers_count
      });
      item.addEventListener('click', () => {
        addRepository(repo);
      });
      autocompleteList.appendChild(item);
    });

    autocompleteList.style.display = 'block';
  } catch (err) {
    console.error('Ошибка:', err);
    autocompleteList.innerHTML = '<div class="error">Ошибка загрузки</div>';
    autocompleteList.style.display = 'block';
  }
}, 300);

function addRepository(repo) {
  if (addedRepositories.some(r => r.id === repo.id)) {
    autocompleteList.style.display = 'none';
    searchInput.value = '';
    return;
  }

  const repoData = {
    id: repo.id,
    name: repo.name,
    owner: repo.owner.login,
    stars: repo.stargazers_count
  };

  addedRepositories.push(repoData);
  renderRepositories();

  searchInput.value = '';
  autocompleteList.innerHTML = '';
  autocompleteList.style.display = 'none';
}

function renderRepositories() {
  repositoriesList.innerHTML = '';
  addedRepositories.forEach(repo => {
    const repoElement = document.createElement('div');
    repoElement.className = 'repository-item';
    repoElement.innerHTML = `
      <div class="repo-info">
        <strong>${repo.name}</strong><br>
        <small>Владелец: ${repo.owner}</small><br>
        <small>Звёзд: ${repo.stars}</small>
      </div>
      <button class="delete-btn" data-id="${repo.id}">Удалить</button>
    `;
    repositoriesList.appendChild(repoElement);
  });

  document.querySelectorAll('.delete-btn').forEach(button => {
    button.addEventListener('click', function () {
      const id = Number(this.dataset.id);
      addedRepositories = addedRepositories.filter(repo => repo.id !== id);
      renderRepositories();
    });
  });
}

searchInput.addEventListener('input', handleInput);

document.addEventListener('click', (e) => {
  if (!searchInput.contains(e.target) && !autocompleteList.contains(e.target)) {
    autocompleteList.style.display = 'none';
  }
});
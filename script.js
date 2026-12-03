const repositoryList = document.querySelector("#repository-list");
const listStatus = document.querySelector("#list-status");

function createRepositoryCard(repository) {
  const item = document.createElement("li");
  item.className = "repository-card";

  const heading = document.createElement("h3");
  const link = document.createElement("a");
  link.href = repository.url;
  link.textContent = repository.name;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  heading.append(link);

  const owner = document.createElement("p");
  owner.className = "repository-owner";
  owner.textContent = `by ${repository.owner}`;

  const description = document.createElement("p");
  description.className = "repository-description";
  description.textContent = repository.description;

  const meta = document.createElement("p");
  meta.className = "repository-meta";

  const language = document.createElement("span");
  language.textContent = repository.language;
  const date = document.createElement("span");
  date.textContent = `Starred ${new Date(`${repository.starredAt}T00:00:00`).toLocaleDateString()}`;
  meta.append(language, date);

  item.append(heading, owner, description, meta);
  return item;
}

async function loadRepositories() {
  try {
    const response = await fetch("events.json");
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const repositories = await response.json();
    if (!Array.isArray(repositories)) {
      throw new Error("Repository data must be a list");
    }

    repositoryList.replaceChildren(...repositories.map(createRepositoryCard));
    listStatus.textContent = repositories.length
      ? ""
      : "No starred repositories to show yet.";
  } catch (error) {
    console.error("Could not load starred repositories:", error);
    listStatus.textContent = "Could not load repositories. Please try again later.";
  }
}

loadRepositories();

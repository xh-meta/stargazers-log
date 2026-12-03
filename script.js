const repositoryList = document.querySelector("#repository-list");
const listStatus = document.querySelector("#list-status");

function createRepositoryCard(repository) {
  const item = document.createElement("li");
  item.className = "repository-card";

  const heading = document.createElement("h3");
  const link = document.createElement("a");
  link.href = repository.url;
  link.textContent = repository.name;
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

function isValidRepository(repository) {
  if (!repository || typeof repository !== "object") {
    return false;
  }

  const requiredStrings = ["name", "owner", "description", "url", "language", "starredAt"];
  if (!requiredStrings.every((field) => typeof repository[field] === "string" && repository[field].trim())) {
    return false;
  }

  try {
    const url = new URL(repository.url);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return false;
    }
  } catch {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(repository.starredAt)) {
    return false;
  }

  const starredDate = new Date(`${repository.starredAt}T00:00:00`);
  return !Number.isNaN(starredDate.getTime())
    && starredDate.toISOString().slice(0, 10) === repository.starredAt;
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

    const validRepositories = repositories.filter(isValidRepository);
    repositoryList.replaceChildren(...validRepositories.map(createRepositoryCard));

    if (validRepositories.length === 0) {
      listStatus.textContent = repositories.length
        ? "No valid starred repositories are available."
        : "No starred repositories to show yet.";
    } else if (validRepositories.length < repositories.length) {
      listStatus.textContent = "Some starred repositories could not be loaded.";
    } else {
      listStatus.textContent = "";
    }
  } catch (error) {
    console.error("Could not load starred repositories:", error);
    listStatus.textContent = "Could not load repositories. Please try again later.";
  }
}

loadRepositories();

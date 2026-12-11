// ----- 1. LOAD THE JSON -----
async function loadPortfolio() {
  const status = document.getElementById("status");

  // show the loading message (also used again if the visitor presses "Try again")
  status.hidden = false;
  status.textContent = "Loading portfolio...";

  try {
    // relative path so it works on GitHub Pages
    const response = await fetch("data/portfolio.json");

    // check that the file was found before using it
    if (!response.ok) {
      throw new Error("Could not load portfolio.json (status " + response.status + ")");
    }

    // turn the JSON text into a JavaScript object
    const data = await response.json();

    // build each part of the page from the data
    showHero(data.personalInfo);
    showAbout(data.personalInfo);
    showSkills(data.skills);
    showProjects(data.projects);
    showFilters(data.projects);
    showEducation(data.education);
    showContact(data.socialLinks);

    document.getElementById("footerText").textContent =
      "© " + new Date().getFullYear() + " " + data.personalInfo.fullName + ". All rights reserved.";

    // hide "Loading..." and show the page
    status.hidden = true;
    document.getElementById("content").hidden = false;

    setupActiveNav();   // run after the sections exist

  } catch (error) {
    // show a readable message with a button to try again
    console.error(error);
    status.innerHTML =
      "Sorry, the portfolio could not be loaded.<br>" + error.message +
      '<br><br><button type="button" id="retryButton">Try again</button>';
    document.getElementById("retryButton").addEventListener("click", loadPortfolio);
  }
}

// ----- 2. BUILD THE SECTIONS -----
function showHero(info) {
  document.title = info.fullName + " | Portfolio";
document.getElementById("siteName").textContent = "AAA";
  document.getElementById("fullName").textContent = info.fullName;
  document.getElementById("role").textContent = info.role;
  document.getElementById("tagline").textContent = info.tagline;

  const image = document.getElementById("profileImage");
  image.src = info.profileImage;
  image.alt = info.profileAlt;

  const button = document.getElementById("ctaButton");
  button.textContent = info.ctaText;
  button.href = info.ctaLink;
}

function showAbout(info) {
  // map() makes one <p> for each paragraph, join("") glues them together
  document.getElementById("aboutText").innerHTML =
    info.about.map(function (paragraph) {
      return "<p>" + paragraph + "</p>";
    }).join("");

  document.getElementById("interests").innerHTML =
    info.interests.map(function (item) {
      return "<li>" + item + "</li>";
    }).join("");

  document.getElementById("goals").textContent = info.goals;
}

function showSkills(skills) {
  document.getElementById("skillsGrid").innerHTML =
    skills.map(function (group) {
      const items = group.items.map(function (item) {
        return "<li>" + item + "</li>";
      }).join("");

      return `
        <article class="card">
          <h3>${group.category}</h3>
          <ul class="chips">${items}</ul>
        </article>`;
    }).join("");
}

// Each project card is ONE link: the title link is stretched over the whole card by CSS
function showProjects(projects) {
  document.getElementById("projectsGrid").innerHTML =
    projects.map(function (project) {
      const tech = project.technologies.map(function (t) {
        return "<li>" + t + "</li>";
      }).join("");

      return `
        <article class="card project" data-tech="${project.technologies.join(",")}">
          <div class="thumb">
            <img src="${project.image}" alt="${project.imageAlt || project.title}" loading="lazy">
            <span class="open" aria-hidden="true">Open ↗</span>
          </div>
          <h3>
            <a href="${project.link}" target="_blank" rel="noopener">
              ${project.title}<span class="sr-only"> (opens in a new tab)</span>
            </a>
          </h3>
          <p class="muted">${project.description}</p>
          <ul class="chips">${tech}</ul>
        </article>`;
    }).join("");
}

function showEducation(education) {
  document.getElementById("educationList").innerHTML =
    education.map(function (school) {
      return `
        <article class="card">
          <h3>${school.program}</h3>
          <p>${school.institution}</p>
          <p class="muted">${school.years}</p>
          <p>${school.description}</p>
        </article>`;
    }).join("");
}

function showContact(links) {
  document.getElementById("contactLinks").innerHTML =
    links.map(function (link) {
      return `<li><a href="${link.url}" target="_blank" rel="noopener">${link.label}: ${link.text || link.url}</a></li>`;
    }).join("");
}

// ----- 3. INTERACTIVE FEATURES -----

// Feature 1: project filter buttons
function showFilters(projects) {
  // collect each technology once
  const names = ["All"];
  projects.forEach(function (project) {
    project.technologies.forEach(function (tech) {
      if (!names.includes(tech)) {
        names.push(tech);
      }
    });
  });

  const box = document.getElementById("filters");
  box.innerHTML = names.map(function (name) {
    const on = name === "All" ? "on" : "";
    return `<button type="button" data-filter="${name}" class="${on}">${name}</button>`;
  }).join("");

  box.onclick = function (event) {
    const button = event.target.closest("button");
    if (!button) return;

    // highlight the clicked button
    box.querySelectorAll("button").forEach(function (b) {
      b.classList.toggle("on", b === button);
    });

    // hide the projects that do not match
    document.querySelectorAll(".project").forEach(function (card) {
      const techs = card.dataset.tech.split(",");
      card.hidden = !(button.dataset.filter === "All" || techs.includes(button.dataset.filter));
    });
  };
}

// Feature 2: mobile menu button
const menuButton = document.getElementById("menuButton");
const menu = document.getElementById("menu");

menuButton.addEventListener("click", function () {
  const open = menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
});

// close the menu after clicking a link
menu.addEventListener("click", function (event) {
  if (event.target.tagName === "A") {
    menu.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "Menu";
  }
});

// Feature 3: dark / light mode (remembers your choice)
const themeButton = document.getElementById("themeButton");

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  themeButton.textContent = dark ? "Light mode" : "Dark mode";
  themeButton.setAttribute("aria-pressed", String(dark));
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("theme");
} catch (error) {
  // some browsers block storage, so we just skip saving
}
setTheme(savedTheme === "dark");

themeButton.addEventListener("click", function () {
  const goDark = !document.body.classList.contains("dark");
  setTheme(goDark);
  try {
    localStorage.setItem("theme", goDark ? "dark" : "light");
  } catch (error) {
    // ignore
  }
});

// Feature 4: back-to-top button (appears after scrolling down)
const topButton = document.getElementById("topButton");

window.addEventListener("scroll", function () {
  topButton.hidden = window.scrollY < 500;
});

topButton.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Feature 5: highlight the menu link of the section you are viewing
function setupActiveNav() {
  const links = document.querySelectorAll("#menu a");
  const sections = document.querySelectorAll("main section[id]");

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        links.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });

  sections.forEach(function (section) {
    observer.observe(section);
  });
}

// ----- start -----
loadPortfolio();
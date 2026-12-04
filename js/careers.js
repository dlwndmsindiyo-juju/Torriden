const filters = document.querySelector(".job-filters");
const jobs = [...document.querySelectorAll(".job-list li")];
const resultCount = document.querySelector("#job-result-count");
const emptyMessage = document.querySelector("#no-jobs");

function filterJobs() {
  const criteria = new FormData(filters);
  const keyword = criteria.get("keyword").trim().toLowerCase();
  const team = criteria.get("team");
  const employment = criteria.get("employment");
  const experience = criteria.get("experience");
  let visibleCount = 0;

  for (const job of jobs) {
    const matches =
      job.textContent.toLowerCase().includes(keyword) &&
      (!team || job.dataset.team === team) &&
      (!employment || job.dataset.employment.split(" ").includes(employment)) &&
      (!experience || job.dataset.experience === experience);

    job.hidden = !matches;
    if (matches) visibleCount += 1;
  }

  resultCount.textContent = `공고 예시 ${visibleCount}개`;
  emptyMessage.hidden = visibleCount !== 0;
}

filters.addEventListener("input", filterJobs);
filters.addEventListener("reset", () => window.requestAnimationFrame(filterJobs));
filters.addEventListener("submit", (event) => event.preventDefault());

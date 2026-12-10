
document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');

    if (!link) return;

    const targetId = link.getAttribute("href").slice(1);
    const target = document.getElementById(targetId);

    if (!target) return;

    event.preventDefault();

    const header = document.querySelector(".header, .admin-header");
    const headerHeight = header ? header.offsetHeight : 0;

    const targetPosition =
        target.getBoundingClientRect().top +
        window.scrollY -
        headerHeight -
        15;

    window.scrollTo({
        top: Math.max(0, targetPosition),
        behavior: "smooth"
    });

    history.replaceState(null, "", `#${targetId}`);
});

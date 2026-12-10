
document.addEventListener("click", function (event) {
    const link = event.target.closest('a[href^="#"]');

    if (!link) return;

    const targetId = link.getAttribute("href").substring(1);
    const target = document.getElementById(targetId);

    if (!target) return;

    event.preventDefault();

    const header = document.querySelector(
        ".header, .admin-header"
    );

    const headerHeight = header
        ? header.offsetHeight
        : 0;

    const startPosition = window.scrollY;

    const targetPosition =
        target.getBoundingClientRect().top +
        window.scrollY -
        headerHeight -
        20;

    const distance = targetPosition - startPosition;
    const duration = 900;

    let startTime = null;

    function animateScroll(currentTime) {
        if (startTime === null) {
            startTime = currentTime;
        }

        const elapsed = currentTime - startTime;

        const progress = Math.min(
            elapsed / duration,
            1
        );

        const easing = 1 - Math.pow(1 - progress, 4);

        window.scrollTo(
            0,
            startPosition + distance * easing
        );

        if (progress < 1) {
            requestAnimationFrame(animateScroll);
        }
    }

    requestAnimationFrame(animateScroll);

    history.replaceState(null, "", "#" + targetId);
});

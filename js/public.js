(function () {
    const Store = window.VOIDStore;

    document.addEventListener("DOMContentLoaded", async () => {
        await Store.seedDefaults();
        await window.VOIDWorks.renderPublic();
        await window.VOIDArtists.renderPublic();

        const services = await Store.all("services");
        const container = document.getElementById("public-service-list");

        if (container) {
            container.innerHTML = "";

            services.forEach(service => {
                const card = Store.el("article", "service-card");
                card.append(
                    Store.el("span", "", "PLANET INK"),
                    Store.el("h3", "", service.name),
                    Store.el("p", "", service.description)
                );

                if (service.price) {
                    card.append(Store.el(
                        "strong",
                        "service-price",
                        "A partir de " + Number(service.price).toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL"
                        })
                    ));
                }

                container.append(card);
            });
        }

        const settings = await Store.get("settings", "studio") || {};
        const details = document.getElementById("public-studio-details");

        if (details) {
            details.innerHTML = "";

            [
                settings.name || "Planet Ink Tattoo",
                settings.description,
                settings.address,
                settings.hours
            ].filter(Boolean).forEach((value, index) => {
                details.append(Store.el(index === 0 ? "h3" : "p", "", value));
            });
        }

        const links = document.getElementById("public-contact-links");

        if (links) {
            links.innerHTML = "";

            const instagram = String(settings.instagram || "@planetinktattoooe").trim();
            const username = instagram
                .replace(/^@/, "")
                .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
                .replace(/\/$/, "");

            if (username) {
                const link = Store.el("a", "contact-link instagram-link");
                link.href = "https://www.instagram.com/" + username + "/";
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.append(
                    Store.el("strong", "", "INSTAGRAM"),
                    Store.el("span", "", "Acompanhe nossos trabalhos e fale com o Planet Ink Tattoo")
                );
                links.append(link);
            }
        }
    });
})();

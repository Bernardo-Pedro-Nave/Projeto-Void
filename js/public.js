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
                card.append(Store.el("span", "", "VOID"), Store.el("h3", "", service.name), Store.el("p", "", service.description));
                if (service.price) card.append(Store.el("strong", "service-price", "A partir de " + Number(service.price).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })));
                container.append(card);
            });
        }

        const settings = await Store.get("settings", "studio") || {};
        const details = document.getElementById("public-studio-details");
        if (details) {
            details.innerHTML = "";
            [settings.name || "VOID — Tattoo & Piercing", settings.description, settings.address, settings.hours].filter(Boolean).forEach((value, index) => details.append(Store.el(index === 0 ? "h3" : "p", "", value)));
        }

        const links = document.getElementById("public-contact-links");
        if (links) {
            links.innerHTML = "";
            const whatsapp = String(settings.whatsapp || "").replace(/\D/g, "");
            const instagram = String(settings.instagram || "").trim();
            if (whatsapp) {
                const link = Store.el("a", "contact-link whatsapp-link");
                link.href = "https://wa.me/" + whatsapp;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.append(Store.el("strong", "", "WHATSAPP"), Store.el("span", "", "Converse diretamente com o estúdio"));
                links.append(link);
            }
            if (instagram) {
                const username = instagram.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/$/, "");
                const link = Store.el("a", "contact-link instagram-link");
                link.href = "https://www.instagram.com/" + username + "/";
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.append(Store.el("strong", "", "INSTAGRAM"), Store.el("span", "", "Veja nossos trabalhos e envie uma mensagem"));
                links.append(link);
            }
            if (!whatsapp && !instagram) links.append(Store.el("p", "", "Os canais de contato serão adicionados em breve."));
        }
    });
})();

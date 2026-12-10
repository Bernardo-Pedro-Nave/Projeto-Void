
(function () {
    const Store = window.VOIDStore;
    const $ = id => document.getElementById(id);

    async function renderServices() {
        const list = $("service-list");

        if (!list) return;

        const services = await Store.all("services");

        list.innerHTML = "";

        services.forEach(service => {
            const card = Store.el("article", "admin-item");

            const details = Store.el("div", "admin-item-details");

            details.append(
                Store.el("h3", "", service.name),
                Store.el("p", "", service.description)
            );

            details.append(
                Store.el(
                    "p",
                    "service-price-admin",
                    service.price
                        ? "A partir de " + Number(service.price).toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL"
                        })
                        : "Preço sob consulta"
                )
            );

            const actions = Store.el("div", "item-actions");

            const edit = Store.el("button", "secondary-btn", "EDITAR");
            edit.type = "button";

            edit.addEventListener("click", () => {
                $("service-id").value = service.id;
                $("service-name").value = service.name;
                $("service-description").value = service.description;
                $("service-price").value = service.price || "";

                $("service-submit").textContent = "SALVAR ALTERAÇÕES";

                $("service-form").scrollIntoView({
                    behavior: "smooth"
                });
            });

            const del = Store.el("button", "danger-btn", "REMOVER");
            del.type = "button";

            del.addEventListener("click", async () => {
                if (!confirm("Remover este serviço?")) return;

                await Store.remove("services", service.id);

                renderServices();
                renderPublicServices();
                updateDashboard();
            });

            actions.append(edit, del);

            card.append(details, actions);

            list.append(card);
        });
    }

    async function renderPublicServices() {
        const container = $("public-service-list");

        if (!container) return;

        const services = await Store.all("services");

        container.innerHTML = "";

        services.forEach(service => {
            const card = Store.el("article", "service-card");

            card.append(
                Store.el("span", "", "VOID"),
                Store.el("h3", "", service.name),
                Store.el("p", "", service.description)
            );

            if (service.price) {
                card.append(
                    Store.el(
                        "strong",
                        "service-price",
                        "A partir de " + Number(service.price).toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL"
                        })
                    )
                );
            }

            container.append(card);
        });
    }

    function initServices() {
        const form = $("service-form");

        if (!form) return;

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const id = $("service-id").value || crypto.randomUUID();

            await Store.put("services", {
                id,
                name: $("service-name").value.trim(),
                description: $("service-description").value.trim(),
                price: $("service-price").value
            });

            form.reset();

            $("service-id").value = "";
            $("service-submit").textContent = "ADICIONAR SERVIÇO";

            await renderServices();
            await renderPublicServices();
            await updateDashboard();
        });

        renderServices();
    }

    async function renderStudio() {
        const settings = await Store.get("settings", "studio");

        if (!settings) return;

        $("studio-name").value = settings.name || "";
        $("studio-description").value = settings.description || "";
        $("studio-address").value = settings.address || "";
        $("studio-hours").value = settings.hours || "";
        $("studio-whatsapp").value = settings.whatsapp || "";
        $("studio-instagram").value = settings.instagram || "";
    }

    async function renderPublicStudio() {
        const settings = await Store.get("settings", "studio") || {};

        const box = $("public-studio-details");
        const links = $("public-contact-links");

        if (box) {
            box.innerHTML = "";

            [
                settings.name || "VOID — Tattoo & Piercing",
                settings.description,
                settings.address,
                settings.hours
            ].filter(Boolean).forEach((value, index) => {
                box.append(
                    Store.el(index === 0 ? "h3" : "p", "", value)
                );
            });
        }

        if (links) {
            links.innerHTML = "";

            const whatsapp = String(settings.whatsapp || "").replace(/\D/g, "");
            const instagram = String(settings.instagram || "").trim();

            if (whatsapp) {
                const link = Store.el("a", "contact-link whatsapp-link");

                link.href = "https://wa.me/" + whatsapp;
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                link.append(
                    Store.el("strong", "", "WHATSAPP"),
                    Store.el("span", "", "Converse diretamente com o estúdio")
                );

                links.append(link);
            }

            if (instagram) {
                const username = instagram
                    .replace(/^@/, "")
                    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
                    .replace(/\/$/, "");

                const link = Store.el("a", "contact-link instagram-link");

                link.href = "https://www.instagram.com/" + username + "/";
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                link.append(
                    Store.el("strong", "", "INSTAGRAM"),
                    Store.el("span", "", "Veja nossos trabalhos e envie uma mensagem")
                );

                links.append(link);
            }
        }
    }

    async function updateDashboard() {
        const [works, artists, services] = await Promise.all([
            Store.all("works"),
            Store.all("artists"),
            Store.all("services")
        ]);

        $("stat-works").textContent = works.length;
        $("stat-artists").textContent = artists.length;
        $("stat-services").textContent = services.length;
    }

    window.updateDashboard = updateDashboard;

    document.addEventListener("DOMContentLoaded", async () => {
        if (!$("work-form")) return;

        await Store.seedDefaults();

        window.VOIDArtists.init();
        window.VOIDWorks.init();

        initServices();

        await renderStudio();
        await updateDashboard();

        $("studio-form").addEventListener("submit", async event => {
            event.preventDefault();

            await Store.put("settings", {
                id: "studio",
                name: $("studio-name").value.trim(),
                description: $("studio-description").value.trim(),
                address: $("studio-address").value.trim(),
                hours: $("studio-hours").value.trim(),
                whatsapp: $("studio-whatsapp").value.trim(),
                instagram: $("studio-instagram").value.trim()
            });

            await renderPublicStudio();

            alert("Informações do estúdio salvas neste navegador.");
        });

        document.querySelectorAll("[data-reset]").forEach(button => {
            button.addEventListener("click", () => {
                const form = $(button.dataset.reset);

                form.reset();

                const id = form.querySelector('input[type="hidden"]');

                if (id) id.value = "";

                const preview = form.querySelector(".form-preview");

                if (preview) preview.hidden = true;

                const submit = form.querySelector('button[type="submit"]');

                if (submit) {
                    submit.textContent =
                        form.id === "artist-form"
                            ? "ADICIONAR ARTISTA"
                            : form.id === "work-form"
                                ? "ADICIONAR TRABALHO"
                                : "ADICIONAR SERVIÇO";
                }
            });
        });

        $("export-data").addEventListener("click", async () => {
            const data = {};

            for (const name of ["artists", "works", "services", "settings"]) {
                data[name] = await Store.all(name);
            }

            const url = URL.createObjectURL(
                new Blob(
                    [JSON.stringify(data, null, 2)],
                    { type: "application/json" }
                )
            );

            const a = document.createElement("a");

            a.href = url;
            a.download = "void-backup.json";
            a.click();

            URL.revokeObjectURL(url);
        });

        $("clear-data").addEventListener("click", async () => {
            if (!confirm("Isso apagará todos os dados salvos neste navegador. Continuar?")) {
                return;
            }

            await Store.clearAll();

            location.reload();
        });
    });
})();

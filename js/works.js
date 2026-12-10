(function () {
    const Store = window.VOIDStore;

    async function renderPublicWorks() {
        const works = await Store.all("works");
        ["tattoo", "piercing"].forEach(category => {
            const container = document.getElementById(category === "tattoo" ? "public-tattoo-list" : "public-piercing-list");
            if (!container) return;
            container.innerHTML = "";
            works.filter(work => work.category === category).sort((a, b) => Number(b.featured) - Number(a.featured)).forEach(work => {
                const card = Store.el("article", "gallery-card");
                const img = Store.el("img");
                img.src = work.photo || "";
                img.alt = work.description;
                const caption = Store.el("div", "gallery-caption");
                caption.append(Store.el("span", "", (work.featured ? "DESTAQUE / " : "") + (work.artist || category.toUpperCase())));
                caption.append(Store.el("h4", "", work.description));
                card.append(img, caption);
                container.append(card);
            });
        });
    }

    async function renderAdminWorks() {
        const list = document.getElementById("work-list");
        if (!list) return;
        const works = await Store.all("works");
        list.innerHTML = "";
        works.forEach(work => {
            const card = Store.el("article", "admin-item");
            const img = Store.el("img");
            img.src = work.photo || "";
            img.alt = "";
            const details = Store.el("div", "admin-item-details");
            details.append(Store.el("h3", "", work.description));
            details.append(Store.el("p", "", (work.category === "tattoo" ? "Tattoo" : "Piercing") + (work.artist ? " • " + work.artist : "") + (work.featured ? " • Destaque" : "")));
            const actions = Store.el("div", "item-actions");
            const edit = Store.el("button", "secondary-btn", "EDITAR");
            edit.type = "button";
            edit.addEventListener("click", () => {
                document.getElementById("work-id").value = work.id;
                document.getElementById("work-category").value = work.category;
                document.getElementById("work-description").value = work.description;
                document.getElementById("work-artist").value = work.artist || "";
                document.getElementById("work-featured").checked = !!work.featured;
                const preview = document.getElementById("work-preview");
                preview.src = work.photo || "";
                preview.hidden = !work.photo;
                document.getElementById("work-submit").textContent = "SALVAR ALTERAÇÕES";
                document.getElementById("work-form").scrollIntoView({ behavior: "smooth" });
            });
            const del = Store.el("button", "danger-btn", "REMOVER");
            del.type = "button";
            del.addEventListener("click", async () => {
                if (!confirm("Deseja remover este trabalho?")) return;
                await Store.remove("works", work.id);
                await renderAdminWorks(); await renderPublicWorks();
                if (window.updateDashboard) window.updateDashboard();
            });
            actions.append(edit, del);
            card.append(img, details, actions);
            list.append(card);
        });
    }

    function initWorks() {
        const form = document.getElementById("work-form");
        if (!form) return;
        const file = document.getElementById("work-photo");
        const preview = document.getElementById("work-preview");
        file.addEventListener("change", async () => {
            try {
                const data = await Store.fileToDataURL(file.files[0]);
                if (data) { preview.src = data; preview.hidden = false; }
            } catch (error) { alert(error.message); file.value = ""; }
        });
        form.addEventListener("submit", async event => {
            event.preventDefault();
            try {
                const id = document.getElementById("work-id").value || crypto.randomUUID();
                const old = await Store.get("works", id);
                const photo = file.files[0] ? await Store.uploadImage(file.files[0], "works") : old?.photo;
                if (!photo) { alert("Escolha uma fotografia."); return; }
                await Store.put("works", {
                    id, photo, category: document.getElementById("work-category").value,
                    description: document.getElementById("work-description").value.trim(),
                    artist: document.getElementById("work-artist").value.trim(),
                    featured: document.getElementById("work-featured").checked
                });
                form.reset(); document.getElementById("work-id").value = "";
                preview.hidden = true; document.getElementById("work-submit").textContent = "ADICIONAR TRABALHO";
                await renderAdminWorks(); await renderPublicWorks();
                if (window.updateDashboard) window.updateDashboard();
            } catch (error) { alert(error.message || "Não foi possível salvar o trabalho."); }
        });
        renderAdminWorks();
    }

    window.VOIDWorks = { init: initWorks, renderPublic: renderPublicWorks, renderAdmin: renderAdminWorks };
})();
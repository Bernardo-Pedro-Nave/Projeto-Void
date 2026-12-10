(function () {
    const Store = window.VOIDStore;

    async function renderPublicArtists() {
        const container = document.getElementById("public-artist-list");
        if (!container) return;
        const artists = await Store.all("artists");
        container.innerHTML = "";
        artists.forEach((artist, index) => {
            const card = Store.el("article", "artist-card");
            const imageWrap = Store.el("div", "artist-image");
            const image = Store.el("img");
            image.src = artist.photo || "";
            image.alt = "Retrato de " + artist.name;
            const number = Store.el("span", "artist-number", String(index + 1).padStart(2, "0"));
            imageWrap.append(image, number);
            const info = Store.el("div", "artist-info");
            info.append(Store.el("span", "artist-specialty", artist.specialty));
            const title = Store.el("h3");
            title.append(document.createTextNode(artist.name), Store.el("span", "", "."));
            info.append(title);
            if (artist.bio) info.append(Store.el("p", "", artist.bio));
            if (artist.instagram) {
                const link = Store.el("a", "artist-social", "INSTAGRAM");
                link.href = artist.instagram.startsWith("http") ? artist.instagram : "https://instagram.com/" + artist.instagram.replace("@", "");
                link.target = "_blank";
                link.rel = "noopener";
                info.append(link);
            }
            card.append(imageWrap, info);
            container.append(card);
        });
    }

    async function renderAdminArtists() {
        const list = document.getElementById("artist-list");
        if (!list) return;
        const artists = await Store.all("artists");
        list.innerHTML = "";
        artists.forEach(artist => {
            const card = Store.el("article", "admin-item");
            const img = Store.el("img");
            img.src = artist.photo || "";
            img.alt = "";
            const details = Store.el("div", "admin-item-details");
            details.append(Store.el("h3", "", artist.name), Store.el("p", "", artist.specialty));
            if (artist.bio) details.append(Store.el("p", "", artist.bio));
            const actions = Store.el("div", "item-actions");
            const edit = Store.el("button", "secondary-btn", "EDITAR");
            edit.type = "button";
            edit.addEventListener("click", () => {
                document.getElementById("artist-id").value = artist.id;
                document.getElementById("artist-name").value = artist.name;
                document.getElementById("artist-specialty").value = artist.specialty;
                document.getElementById("artist-bio").value = artist.bio || "";
                document.getElementById("artist-instagram").value = artist.instagram || "";
                const preview = document.getElementById("artist-preview");
                preview.src = artist.photo || "";
                preview.hidden = !artist.photo;
                document.getElementById("artist-submit").textContent = "SALVAR ALTERAÇÕES";
                document.getElementById("artist-form").scrollIntoView({ behavior: "smooth" });
            });
            const del = Store.el("button", "danger-btn", "REMOVER");
            del.type = "button";
            del.addEventListener("click", async () => {
                if (!confirm("Deseja remover este artista?")) return;
                await Store.remove("artists", artist.id);
                await renderAdminArtists();
                await renderPublicArtists();
                if (window.updateDashboard) window.updateDashboard();
            });
            actions.append(edit, del);
            card.append(img, details, actions);
            list.append(card);
        });
    }

    function initArtists() {
        const form = document.getElementById("artist-form");
        if (!form) return;
        const file = document.getElementById("artist-photo");
        const preview = document.getElementById("artist-preview");
        file.addEventListener("change", async () => {
            try {
                const data = await Store.fileToDataURL(file.files[0]);
                if (data) { preview.src = data; preview.hidden = false; }
            } catch (error) { alert(error.message); file.value = ""; }
        });
        form.addEventListener("submit", async event => {
            event.preventDefault();
            try {
                const id = document.getElementById("artist-id").value || crypto.randomUUID();
                const old = await Store.get("artists", id);
                const photo = file.files[0] ? await Store.uploadImage(file.files[0], "artists") : old?.photo;
                if (!photo) { alert("Escolha uma fotografia."); return; }
                await Store.put("artists", {
                    id, name: document.getElementById("artist-name").value.trim(),
                    specialty: document.getElementById("artist-specialty").value.trim(),
                    bio: document.getElementById("artist-bio").value.trim(),
                    instagram: document.getElementById("artist-instagram").value.trim(), photo
                });
                form.reset(); document.getElementById("artist-id").value = "";
                preview.hidden = true; document.getElementById("artist-submit").textContent = "ADICIONAR ARTISTA";
                await renderAdminArtists(); await renderPublicArtists();
                if (window.updateDashboard) window.updateDashboard();
            } catch (error) { alert(error.message || "Não foi possível salvar o artista."); }
        });
        renderAdminArtists();
    }

    window.VOIDArtists = { init: initArtists, renderPublic: renderPublicArtists, renderAdmin: renderAdminArtists };
})();
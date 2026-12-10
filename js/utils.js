(function () {
    const DB_NAME = "void_studio_db";
    const DB_VERSION = 2;
    let database;

    function openDB() {
        if (database) return Promise.resolve(database);
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            request.onupgradeneeded = () => {
                const db = request.result;
                if (db.objectStoreNames.contains("appointments")) {
                    db.deleteObjectStore("appointments");
                }

                ["artists", "works", "services", "settings"].forEach(store => {
                    if (!db.objectStoreNames.contains(store)) {
                        db.createObjectStore(store, { keyPath: "id" });
                    }
                });
            };
            request.onsuccess = () => { database = request.result; resolve(database); };
            request.onerror = () => reject(request.error);
        });
    }

    async function all(store) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const request = db.transaction(store, "readonly").objectStore(store).getAll();
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error);
        });
    }

    async function get(store, id) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const request = db.transaction(store, "readonly").objectStore(store).get(id);
            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(request.error);
        });
    }

    async function put(store, value) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const request = db.transaction(store, "readwrite").objectStore(store).put(value);
            request.onsuccess = () => resolve(value);
            request.onerror = () => reject(request.error);
        });
    }

    async function remove(store, id) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const request = db.transaction(store, "readwrite").objectStore(store).delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async function clearAll() {
        const db = await openDB();
        const names = ["artists", "works", "services", "settings"];
        await Promise.all(names.map(store => new Promise((resolve, reject) => {
            const request = db.transaction(store, "readwrite").objectStore(store).clear();
            request.onsuccess = resolve;
            request.onerror = () => reject(request.error);
        })));
    }

    function fileToDataURL(file) {
        if (!file) return Promise.resolve(null);
        if (!file.type.startsWith("image/")) return Promise.reject(new Error("Selecione um arquivo de imagem."));
        if (file.size > 8 * 1024 * 1024) return Promise.reject(new Error("A imagem deve ter no máximo 8 MB."));
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
            reader.readAsDataURL(file);
        });
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    async function seedDefaults() {
        const seeded = await get("settings", "seeded");

        if (seeded) {
            const migration = await get("settings", "planetInkMigration");

            if (!migration) {
                const currentSettings = await get("settings", "studio") || {};
                delete currentSettings.whatsapp;
                currentSettings.name = "Planet Ink Tattoo";
                currentSettings.instagram = "@planetinktattoooe";

                await put("settings", { ...currentSettings, id: "studio" });
                await put("settings", { id: "planetInkMigration", value: true });
            }

            return;
        }

        const defaultsArtists = [
            { id: "artist-alex", name: "ALEX", specialty: "BLACKWORK / REALISMO", bio: "Arte em cada detalhe. Especialista em composições marcantes e contrastes.", instagram: "", photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900" },
            { id: "artist-maya", name: "MAYA", specialty: "FINE LINE / OLD SCHOOL", bio: "Delicadeza, personalidade e criatividade em cada desenho.", instagram: "", photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900" },
            { id: "artist-noah", name: "NOAH", specialty: "BODY PIERCING", bio: "Precisão e atenção aos detalhes na escolha e aplicação de piercings.", instagram: "", photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=900" }
        ];

        const defaultsWorks = [
            { id: "work-tattoo-1", category: "tattoo", description: "EXPRESSÃO", artist: "BLACKWORK", featured: true, photo: "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?w=900" },
            { id: "work-tattoo-2", category: "tattoo", description: "IDENTIDADE", artist: "TATTOO", featured: false, photo: "https://images.unsplash.com/photo-1565058379802-bbe93b2f703a?w=900" },
            { id: "work-piercing-1", category: "piercing", description: "DETALHES", artist: "PIERCING", featured: true, photo: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=900" },
            { id: "work-piercing-2", category: "piercing", description: "PERSONALIDADE", artist: "PIERCING", featured: false, photo: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=900" }
        ];

        const defaultsServices = [
            { id: "service-tattoo", name: "TATTOO", description: "Transformamos ideias em arte permanente.", price: "" },
            { id: "service-piercing", name: "PIERCING", description: "Detalhes que expressam sua identidade.", price: "" }
        ];

        for (const item of defaultsArtists) await put("artists", item);
        for (const item of defaultsWorks) await put("works", item);
        for (const item of defaultsServices) await put("services", item);

        await put("settings", {
            id: "studio",
            name: "Planet Ink Tattoo",
            description: "Mais que estética. Uma forma de expressão, identidade e personalidade.",
            address: "",
            hours: "",
            instagram: "@planetinktattoooe"
        });
        await put("settings", { id: "seeded", value: true });
        await put("settings", { id: "planetInkMigration", value: true });
    }

    window.VOIDStore = { all, get, put, remove, clearAll, fileToDataURL, el, seedDefaults };
})();
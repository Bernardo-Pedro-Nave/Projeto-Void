(function () {
    const client = window.VOIDSupabase;
    const TABLES = {
        artists: "artists",
        works: "works",
        services: "services",
        settings: "studio_settings"
    };

    function fromDatabase(store, row) {
        if (!row) return null;
        if (store === "settings") return { ...row, id: "studio" };
        return row;
    }

    function toDatabase(store, value) {
        const data = { ...value };
        if (store === "settings") {
            delete data.id;
            return {
                id: "studio",
                name: data.name || "Planet Ink Tattoo",
                description: data.description || "",
                address: data.address || "",
                hours: data.hours || "",
                instagram: data.instagram || "@planetinktattoooe"
            };
        }
        if (store === "services" && (data.price === "" || data.price === undefined)) data.price = null;
        return data;
    }

    async function all(store) {
        const { data, error } = await client.from(TABLES[store]).select("*");
        if (error) throw error;
        return (data || []).map(row => fromDatabase(store, row));
    }

    async function get(store, id) {
        const key = store === "settings" ? "studio" : id;
        const { data, error } = await client.from(TABLES[store]).select("*").eq("id", key).maybeSingle();
        if (error) throw error;
        return fromDatabase(store, data);
    }

    async function put(store, value) {
        const { data, error } = await client.from(TABLES[store]).upsert(toDatabase(store, value)).select().single();
        if (error) throw error;
        return fromDatabase(store, data);
    }

    async function remove(store, id) {
        const { error } = await client.from(TABLES[store]).delete().eq("id", store === "settings" ? "studio" : id);
        if (error) throw error;
    }

    async function clearAll() {
        for (const store of ["artists", "works", "services", "settings"]) {
            const { error } = await client.from(TABLES[store]).delete().neq("id", "");
            if (error) throw error;
        }
    }

    async function uploadImage(file, folder) {
        if (!file) return null;
        if (!file.type.startsWith("image/")) throw new Error("Selecione um arquivo de imagem.");
        if (file.size > 8 * 1024 * 1024) throw new Error("A imagem deve ter no máximo 8 MB.");
        const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const path = `${folder}/${crypto.randomUUID()}.${extension || "jpg"}`;
        const { error } = await client.storage.from("planet-ink-images").upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type
        });
        if (error) throw error;
        const { data } = client.storage.from("planet-ink-images").getPublicUrl(path);
        return data.publicUrl;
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
        return;
    }

    window.VOIDStore = { all, get, put, remove, clearAll, fileToDataURL, uploadImage, el, seedDefaults };
})();

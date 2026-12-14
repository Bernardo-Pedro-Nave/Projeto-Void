
(function () {
    const Store = window.VOIDStore;
    const Auth = window.VOIDSupabase.auth;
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
                $("service-form").scrollIntoView({ behavior: "smooth" });
            });

            const del = Store.el("button", "danger-btn", "REMOVER");
            del.type = "button";

            del.addEventListener("click", async () => {
                if (!confirm("Remover este serviço?")) return;

                try {
                    await Store.remove("services", service.id);
                    await renderServices();
                    await updateDashboard();
                } catch (error) {
                    alert(error.message);
                }
            });

            actions.append(edit, del);
            card.append(details, actions);
            list.append(card);
        });
    }

    function initServices() {
        const form = $("service-form");
        if (!form) return;

        form.addEventListener("submit", async event => {
            event.preventDefault();

            try {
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
                await updateDashboard();
            } catch (error) {
                alert("Não foi possível salvar o serviço: " + error.message);
            }
        });

        renderServices();
    }

    async function renderStudio() {
        const settings = await Store.get("settings", "studio");
        if (!settings) return;

        $("studio-name").value = settings.name || "Planet Ink Tattoo";
        $("studio-description").value = settings.description || "";
        $("studio-address").value = settings.address || "";
        $("studio-hours").value = settings.hours || "";
        $("studio-instagram").value = settings.instagram || "@planetinktattoooe";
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

    async function startAdmin() {
        try {
            window.VOIDArtists.init();
            window.VOIDWorks.init();
            initServices();

            await renderStudio();
            await updateDashboard();
        } catch (error) {
            alert(
                "Não foi possível carregar os dados do Supabase. Confira a configuração e as políticas RLS.\n\n" +
                error.message
            );
        }

        $("studio-form").addEventListener("submit", async event => {
            event.preventDefault();

            try {
                await Store.put("settings", {
                    id: "studio",
                    name: $("studio-name").value.trim(),
                    description: $("studio-description").value.trim(),
                    address: $("studio-address").value.trim(),
                    hours: $("studio-hours").value.trim(),
                    instagram: $("studio-instagram").value.trim()
                });

                alert("Informações do estúdio salvas na nuvem.");
            } catch (error) {
                alert("Não foi possível salvar: " + error.message);
            }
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
            try {
                const data = {};

                for (const name of ["artists", "works", "services", "settings"]) {
                    data[name] = await Store.all(name);
                }

                const url = URL.createObjectURL(
                    new Blob([JSON.stringify(data, null, 2)], {
                        type: "application/json"
                    })
                );

                const link = document.createElement("a");
                link.href = url;
                link.download = "planet-ink-backup.json";
                link.click();

                URL.revokeObjectURL(url);
            } catch (error) {
                alert(error.message);
            }
        });

        $("clear-data").addEventListener("click", async () => {
            if (!confirm("Isso apagará TODOS os dados do site na nuvem. Continuar?")) return;

            alert("Por segurança, a exclusão em massa foi desativada. Remova os itens individualmente pelo painel.");
        });
    }

    document.addEventListener("DOMContentLoaded", async () => {
        const loginScreen = $("admin-login");
        const adminContent = document.querySelectorAll(".admin-header, .admin-container");
        const loginForm = $("admin-login-form");
        const loginMessage = $("login-message");
        const logoutButton = $("admin-logout");

        function showAdmin(isLoggedIn) {
            loginScreen.hidden = isLoggedIn;
            adminContent.forEach(element => {
                element.hidden = !isLoggedIn;
            });
        }

        loginForm.addEventListener("submit", event => {
            event.preventDefault();
        });

        $("admin-login-button").addEventListener("click", async () => {
            const email = $("admin-email").value.trim();
            const password = $("admin-password").value;
            const button = $("admin-login-button");

            if (!email || !password) {
                loginMessage.textContent = "Preencha o e-mail e a senha.";
                return;
            }

            loginMessage.textContent = "Entrando...";
            button.disabled = true;

            try {
                const { error } = await Auth.signInWithPassword({
                    email,
                    password
                });

                if (error) {
                    console.error("Erro retornado pelo Supabase:", error);
                
                    loginMessage.textContent = "Erro: " + error.message;
                    return;
                }
            } catch (error) {
                console.error("Erro no login:", error);
                loginMessage.textContent = "Erro ao tentar entrar. Verifique sua conexão.";
            } finally {
                button.disabled = false;
            }
        });

        logoutButton.addEventListener("click", async () => {
            const { error } = await Auth.signOut();

            if (error) {
                alert(error.message);
            }
        });

        const { data, error } = await Auth.getSession();

        if (error) {
            loginMessage.textContent = error.message;
            showAdmin(false);
            return;
        }

        showAdmin(!!data.session);

        window.VOID_ADMIN_STARTED = !!data.session;

        if (data.session) {
            await startAdmin();
        }

        Auth.onAuthStateChange(async (_event, session) => {
            showAdmin(!!session);

            if (session && !window.VOID_ADMIN_STARTED) {
                window.VOID_ADMIN_STARTED = true;
                await startAdmin();
            }

            if (!session) {
                window.VOID_ADMIN_STARTED = false;
            }
        });
    });
})();

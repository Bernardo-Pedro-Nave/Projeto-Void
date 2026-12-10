(function () {
    const Store = window.VOIDStore;
    document.addEventListener("DOMContentLoaded", async () => {
        if (!document.getElementById("appointment-form")) return;
        await Store.seedDefaults();
        await window.VOIDWorks.renderPublic();
        await window.VOIDArtists.renderPublic();
        const services = await Store.all("services");
        const container = document.getElementById("public-service-list");
        const select = document.getElementById("booking-service");
        container.innerHTML = ""; select.innerHTML = '<option value="">Selecione</option>';
        services.forEach(service => {
            const card = Store.el("article", "service-card");
            card.append(Store.el("span", "", "VOID"), Store.el("h3", "", service.name), Store.el("p", "", service.description));
            if (service.price) card.append(Store.el("strong", "service-price", "A partir de " + Number(service.price).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })));
            container.append(card);
            const option = Store.el("option", "", service.name); option.value = service.name; select.append(option);
        });
        const settings = await Store.get("settings", "studio") || {};
        const details = document.getElementById("public-studio-details");
        [settings.name || "VOID — Tattoo & Piercing", settings.description, settings.address, settings.hours].filter(Boolean).forEach((value, index) => details.append(Store.el(index === 0 ? "h3" : "p", "", value)));
        if (settings.whatsapp) {
            const a = Store.el("a", "button-primary", "WHATSAPP"); a.href = "https://wa.me/" + settings.whatsapp.replace(/\D/g, ""); a.target = "_blank"; a.rel = "noopener"; details.append(a);
        }
        if (settings.instagram) {
            const a = Store.el("a", "button-secondary", "INSTAGRAM"); a.href = settings.instagram.startsWith("http") ? settings.instagram : "https://instagram.com/" + settings.instagram.replace("@", ""); a.target = "_blank"; a.rel = "noopener"; details.append(a);
        }
        document.getElementById("appointment-form").addEventListener("submit", async event => {
            event.preventDefault();
            const item = {
                id: crypto.randomUUID(), name: document.getElementById("booking-name").value.trim(),
                phone: document.getElementById("booking-phone").value.trim(),
                service: document.getElementById("booking-service").value,
                artist: document.getElementById("booking-artist").value.trim(),
                date: document.getElementById("booking-date").value,
                message: document.getElementById("booking-message").value.trim(),
                status: "Nova", createdAt: Date.now()
            };
            await Store.put("appointments", item);
            event.target.reset();
            document.getElementById("booking-feedback").textContent = "Solicitação salva neste navegador. O estúdio precisa confirmar o atendimento.";
        });
    });
})();
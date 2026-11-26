window.addEventListener("load", () => {
  window.ui = SwaggerUIBundle({
    dom_id: "#swagger-ui",
    configUrl: "/v3/api-docs/swagger-config",
    validatorUrl: null,
    deepLinking: true,
    presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
    plugins: [SwaggerUIBundle.plugins.DownloadUrl],
    layout: "StandaloneLayout",
    requestInterceptor: async (request) => {
      const url = new URL(request.url, location.origin);
      const method = (request.method || "GET").toUpperCase();
      if (
        url.origin !== location.origin ||
        !url.pathname.startsWith("/api/") ||
        ["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)
      ) {
        return request;
      }

      const response = await fetch("/api/auth/csrf", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Could not get a CSRF token. Try the request again.");
      }
      const { token } = await response.json();
      request.headers["X-CSRF-TOKEN"] = token;
      return request;
    },
  });
});

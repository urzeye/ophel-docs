const PAGES_HOST = "ophel-docs.pages.dev";
const LEGACY_DOCS_IMAGE_PREFIX = "/docs/images/";

export default {
	/**
	 * @param {Request} request
	 * @returns {Promise<Response>}
	 */
	async fetch(request) {
		try {
			const url = new URL(request.url);

			// .well-known 路径直接透传
			if (url.pathname.startsWith("/.well-known/")) {
				return fetch(request);
			}

			// 兼容旧 Mintlify /docs/images/* 外链，永久重定向至统一的 /images/*
			if (url.pathname.startsWith(LEGACY_DOCS_IMAGE_PREFIX)) {
				const redirectUrl = new URL(request.url);
				redirectUrl.pathname = url.pathname.slice("/docs".length);
				return Response.redirect(redirectUrl.toString(), 301);
			}

			// 所有页面（含落地页与 /docs/* 文档）均由 Cloudflare Pages 统一提供
			const pagesUrl = new URL(request.url);
			pagesUrl.hostname = PAGES_HOST;

			const pagesRequest = new Request(pagesUrl.toString(), {
				method: request.method,
				headers: (() => {
					const headers = new Headers(request.headers);
					headers.set("Host", PAGES_HOST);
					return headers;
				})(),
				body: ["GET", "HEAD"].includes(request.method)
					? undefined
					: request.body,
				redirect: "follow",
			});

			return fetch(pagesRequest);
		} catch (error) {
			return new Response("Service unavailable", { status: 503 });
		}
	},
};

function webUrl(route) {
    const base = process.env.QA_WEB_BASE_URL;
    if (!base || !/^https?:\/\//i.test(base)) {
        throw new Error("Set QA_WEB_BASE_URL to an authorized test application URL.");
    }
    const url = new URL(base);
    if (url.username || url.password || url.search || url.hash) {
        throw new Error("QA_WEB_BASE_URL must not contain credentials, query parameters, or a fragment.");
    }
    return base.replace(/\/+$/, "") + "/" + route.replace(/^\/+/, "");
}

module.exports = { webUrl };

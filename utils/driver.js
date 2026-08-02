const { Builder } = require("selenium-webdriver");

/**
 * Build a local Chrome Selenium session. Callers are responsible for quitting
 * the returned driver when their suite completes.
 */
async function buildDriver() {
    return await new Builder()
        .forBrowser("chrome")
        .build();
}

module.exports = buildDriver;

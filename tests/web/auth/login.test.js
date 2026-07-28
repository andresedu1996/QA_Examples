const { expect } = require("chai");
const buildDriver = require("../../../utils/driver");
const LoginPage = require("../../../pages/web/LoginPage");

describe("Web Login", function () {

    let driver;
    let loginPage;

    this.timeout(30000);

    before(async function () {
        driver = await buildDriver();
        loginPage = new LoginPage(driver);
    });

    after(async function () {
        await driver.quit();
    });

    it("should login as admin", async function () {

        await loginPage.open();

        await loginPage.login("admin", "password");

        const url = await driver.getCurrentUrl();

        expect(url).to.not.include("login");

    });

});